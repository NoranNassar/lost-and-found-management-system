#include "MatchingEngine.h"
#include <algorithm>
using namespace std;

double MatchingEngine::calculateSimilarity(const Item& x, const Item& y){
    int categoryScore;
    if(x.getCategory() == y.getCategory()){
        categoryScore = 100;
    }
    else{
        categoryScore = 0;
    }
    int colorScore;
    if(x.getColor() == y.getColor()){
        colorScore = 100;
    }
    else{
        colorScore = 0;
    }
    int descriptionScore;
    if(x.getDescription() == y.getDescription()){
        descriptionScore = 100;
    }
    else{
        descriptionScore = 0;
    }
    int locationScore;
    if(x.getLocation() == y.getLocation()){
        locationScore = 100;
    }
    else{
        locationScore = 0;
    }
    int dateScore;
    if(x.getDate() == y.getDate()){
        dateScore = 100;
    }
    else{
        dateScore = 0;
    }
    double totalScore;
    totalScore = (0.25 * categoryScore) + (0.15 * colorScore) + (0.30 * descriptionScore) + (0.15 * locationScore) + (0.15 * dateScore);
    return totalScore;
}


MatchResult MatchingEngine::calculateMatch(const Item& x, const Item& y){
     int categoryScore;
    if(x.getCategory() == y.getCategory()){
        categoryScore = 100;
    }
    else{
        categoryScore = 0;
    }
    int colorScore;
    if(x.getColor() == y.getColor()){
        colorScore = 100;
    }
    else{
        colorScore = 0;
    }
    int descriptionScore;
    if(x.getDescription() == y.getDescription()){
        descriptionScore = 100;
    }
    else{
        descriptionScore = 0;
    }
    int locationScore;
    if(x.getLocation() == y.getLocation()){
        locationScore = 100;
    }
    else{
        locationScore = 0;
    }
    int dateScore;
    if(x.getDate() == y.getDate()){
        dateScore = 100;
    }
    else{
        dateScore = 0;
    }
    double totalScore;
    totalScore = calculateSimilarity(x,y);
    string label;
    if(totalScore >= 80){
        label = "High Potential Match";
    }
    else if(totalScore >= 50){
        label = "Possible Match";
    }
    else{
        label = "Low Potential Match";
    }
    MatchResult obj(x, totalScore, categoryScore, colorScore, descriptionScore, locationScore, dateScore, label);
    return obj;
}


vector<MatchResult> MatchingEngine::findMatches(const Item& x, const vector<Item>& v) {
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
