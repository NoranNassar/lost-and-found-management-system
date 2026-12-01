
#include "MatchingEngine.h"
#include <algorithm>
#include <cctype>
#include <cmath>
#include <set>
#include <sstream>
#include <string>
using namespace std;

namespace {

string normalizeText(const string& text) {
    string result;
    bool previousSpace = true;

    for (unsigned char ch : text) {
        if (isalnum(ch)) {
            result += static_cast<char>(tolower(ch));
            previousSpace = false;
        }
        else if (!previousSpace) {
            result += ' ';
            previousSpace = true;
        }
    }

    if (!result.empty() && result.back() == ' ') {
        result.pop_back();
    }

    return result;
}

set<string> getWords(const string& text) {
    set<string> words;
    stringstream ss(normalizeText(text));
    string word;

    // Words that say nothing about the item itself. "lost" and "found" are
    // here because a lost report and a found report always differ on them.
    static const set<string> fillerWords = {
        "a", "an", "the", "my", "i", "it", "is", "was", "and", "or", "of",
        "in", "on", "at", "to", "near", "with", "after", "beside", "lost", "found"
    };

    while (ss >> word) {
        if (fillerWords.find(word) == fillerWords.end()) {
            words.insert(word);
        }
    }

    return words;
}

double calculateDescriptionSimilarity(const string& a, const string& b) {
    set<string> wordsA = getWords(a);
    set<string> wordsB = getWords(b);

    if (wordsA.empty() || wordsB.empty()) {
        return 0;
    }

    int intersection = 0;

    for (const string& word : wordsA) {
        if (wordsB.find(word) != wordsB.end()) {
            intersection++;
        }
    }

    int unionSize = static_cast<int>(wordsA.size() + wordsB.size()) - intersection;

    return (static_cast<double>(intersection) / unionSize) * 100.0;
}

bool isLeapYear(int year) {
    return (year % 400 == 0) || (year % 4 == 0 && year % 100 != 0);
}

bool parseDate(const string& date, int& year, int& month, int& day) {
    if (date.size() != 10 || date[4] != '-' || date[7] != '-') {
        return false;
    }

    for (int i = 0; i < 10; i++) {
        if (i == 4 || i == 7) {
            continue;
        }

        if (!isdigit(static_cast<unsigned char>(date[i]))) {
            return false;
        }
    }

    year = stoi(date.substr(0, 4));
    month = stoi(date.substr(5, 2));
    day = stoi(date.substr(8, 2));

    if (year < 1 || month < 1 || month > 12 || day < 1) {
        return false;
    }

    int daysInMonth[] = {
        31, 28, 31, 30, 31, 30,
        31, 31, 30, 31, 30, 31
    };

    if (isLeapYear(year)) {
        daysInMonth[1] = 29;
    }

    if (day > daysInMonth[month - 1]) {
        return false;
    }

    return true;
}

int daysFromCivil(int year, unsigned month, unsigned day) {
    year -= (month <= 2);

    int era = (year >= 0 ? year : year - 399) / 400;
    unsigned yearOfEra = static_cast<unsigned>(year - era * 400);

    int adjustedMonth = static_cast<int>(month) + (month > 2 ? -3 : 9);

    unsigned dayOfYear = (153 * adjustedMonth + 2) / 5 + day - 1;

    unsigned dayOfEra = yearOfEra * 365 + yearOfEra / 4
                        - yearOfEra / 100 + dayOfYear;

    return era * 146097 + static_cast<int>(dayOfEra);
}

double calculateDateSimilarity(const string& a, const string& b) {
    int yearA, monthA, dayA;
    int yearB, monthB, dayB;

    if (!parseDate(a, yearA, monthA, dayA) ||
        !parseDate(b, yearB, monthB, dayB)) {
        return 0;
    }

    int daysA = daysFromCivil(yearA, monthA, dayA);
    int daysB = daysFromCivil(yearB, monthB, dayB);

    int difference = abs(daysA - daysB);

    if (difference == 0) {
        return 100;
    }
    else if (difference == 1) {
        return 80;
    }
    else if (difference <= 3) {
        return 60;
    }
    else if (difference <= 7) {
        return 30;
    }

    return 0;
}

double calculateTextFieldScore(const string& a, const string& b) {
    string normalizedA = normalizeText(a);
    string normalizedB = normalizeText(b);

    if (normalizedA.empty() || normalizedB.empty()) {
        return 0;
    }

    return normalizedA == normalizedB ? 100 : 0;
}

}

void MatchingEngine::calculateAttributeScores(
    const Item& x,
    const Item& y,
    double& categoryScore,
    double& colorScore,
    double& descriptionScore,
    double& locationScore,
    double& dateScore
) const {
    categoryScore = calculateTextFieldScore(
        x.getCategory(), y.getCategory()
    );

    colorScore = calculateTextFieldScore(
        x.getColor(), y.getColor()
    );

    descriptionScore = calculateDescriptionSimilarity(
        x.getDescription(), y.getDescription()
    );

    locationScore = calculateTextFieldScore(
        x.getLocation(), y.getLocation()
    );

    dateScore = calculateDateSimilarity(
        x.getDate(), y.getDate()
    );
}

double MatchingEngine::calculateWeightedScore(
    double categoryScore,
    double colorScore,
    double descriptionScore,
    double locationScore,
    double dateScore
) const {
    return (0.25 * categoryScore)
         + (0.15 * colorScore)
         + (0.30 * descriptionScore)
         + (0.15 * locationScore)
         + (0.15 * dateScore);
}

double MatchingEngine::calculateSimilarity(const Item& x, const Item& y) const {
    double categoryScore;
    double colorScore;
    double descriptionScore;
    double locationScore;
    double dateScore;

    calculateAttributeScores(
        x, y,
        categoryScore,
        colorScore,
        descriptionScore,
        locationScore,
        dateScore
    );

    return calculateWeightedScore(
        categoryScore,
        colorScore,
        descriptionScore,
        locationScore,
        dateScore
    );
}

MatchResult MatchingEngine::calculateMatch(const Item& x, const Item& y) const {
    double categoryScore;
    double colorScore;
    double descriptionScore;
    double locationScore;
    double dateScore;

    calculateAttributeScores(
        x, y,
        categoryScore,
        colorScore,
        descriptionScore,
        locationScore,
        dateScore
    );

    double totalScore = calculateWeightedScore(
        categoryScore,
        colorScore,
        descriptionScore,
        locationScore,
        dateScore
    );

    string label;

    if (totalScore >= 80) {
        label = "High Potential Match";
    }
    else if (totalScore >= 50) {
        label = "Possible Match";
    }
    else {
        label = "Low Potential Match";
    }

    return MatchResult(
        y,
        totalScore,
        categoryScore,
        colorScore,
        descriptionScore,
        locationScore,
        dateScore,
        label
    );
}

vector<MatchResult> MatchingEngine::findMatches(
    const Item& x,
    const vector<Item>& v
) const {
    vector<MatchResult> results;

    for (const Item& candidate : v) {
        if (x.getId() == candidate.getId()) {
            continue;
        }

        if (x.getReportType() == candidate.getReportType()) {
            continue;
        }

        MatchResult result = calculateMatch(x, candidate);

        if (result.getScore() >= 50) {
            results.push_back(result);
        }
    }

    sort(results.begin(), results.end(),
         [](const MatchResult& a, const MatchResult& b) {
             return a.getScore() > b.getScore();
         });

    if (results.size() > 5) {
        results.erase(results.begin() + 5, results.end());
    }

    return results;
}
