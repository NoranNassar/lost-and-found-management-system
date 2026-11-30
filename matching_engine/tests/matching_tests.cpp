
#include <iostream>
#include <vector>
#include "MatchingEngine.h"
using namespace std;

int passed = 0;
int failed = 0;

void check(bool condition, string testName) {
    if (condition) {
        cout << "[PASSED] " << testName << endl;
        passed++;
    }
    else {
        cout << "[FAILED] " << testName << endl;
        failed++;
    }
}

int main() {
    MatchingEngine engine;

    Item lostItem(1, "Wallet", "Accessories", "Black",
                  "Black leather wallet", "Library",
                  "2026-11-28", "lost");

    Item exactMatch(2, "Wallet", "Accessories", "Black",
                    "Black leather wallet", "Library",
                    "2026-11-28", "found");

    Item partialMatch(3, "Wallet", "Accessories", "Black",
                      "Black leather wallet", "Different location",
                      "2026-11-26", "found");

    Item differentItem(4, "Bottle", "Bottle", "Blue",
                       "Plastic bottle", "Cafeteria",
                       "2026-11-27", "found");

    Item sameTypeItem(5, "Wallet", "Accessories", "Black",
                      "Black leather wallet", "Library",
                      "2026-11-28", "lost");

    Item caseVariant(6, "Wallet", "accessories", "black",
                     "BLACK LEATHER WALLET", "library",
                     "2026-11-28", "found");

    Item descriptionA(7, "Laptop Bag", "Accessories", "Black",
                      "Black leather laptop bag", "Library",
                      "2026-11-28", "lost");

    Item descriptionB(8, "Laptop Bag", "Accessories", "Black",
                      "Black leather bag", "Library",
                      "2026-11-28", "found");

    Item oneDayLater(9, "Wallet", "Accessories", "Black",
                     "Black leather wallet", "Library",
                     "2026-11-29", "found");

    Item invalidDate(10, "Wallet", "Accessories", "Black",
                     "Black leather wallet", "Library",
                     "invalid-date", "found");

    cout << "Matching Engine Tests" << endl;
    cout << "------------------------" << endl;

    check(engine.calculateSimilarity(lostItem, exactMatch) == 100,
          "Exact match returns 100");

    check(engine.calculateSimilarity(lostItem, differentItem) == 0,
          "Different attributes return 0");

    check(engine.calculateSimilarity(lostItem, caseVariant) == 100,
          "Text comparisons ignore capitalization");

    MatchResult exactResult = engine.calculateMatch(lostItem, exactMatch);

    check(exactResult.getMatchLabel() == "High Potential Match",
          "Correct high potential match label");

    check(exactResult.getCategoryScore() == 100 &&
          exactResult.getColorScore() == 100 &&
          exactResult.getDescriptionScore() == 100 &&
          exactResult.getLocationScore() == 100 &&
          exactResult.getDateScore() == 100,
          "Individual attribute scores are correct");

    MatchResult descriptionResult = engine.calculateMatch(descriptionA, descriptionB);

    check(descriptionResult.getDescriptionScore() == 75,
          "Description similarity uses shared words");

    MatchResult dateResult = engine.calculateMatch(lostItem, oneDayLater);

    check(dateResult.getDateScore() == 80,
          "One-day date difference receives partial score");

    MatchResult invalidDateResult = engine.calculateMatch(lostItem, invalidDate);

    check(invalidDateResult.getDateScore() == 0,
          "Invalid dates receive zero score");

    vector<Item> items = {
        lostItem,
        exactMatch,
        partialMatch,
        differentItem,
        sameTypeItem
    };

    vector<MatchResult> results = engine.findMatches(lostItem, items);

    check(results.size() == 2,
          "Only qualifying opposite-type matches are returned");

    check(results.size() == 2 &&
          results[0].getItem().getId() == 2 &&
          results[1].getItem().getId() == 3,
          "Matches are ranked by descending score");

    bool originalExcluded = true;
    bool sameTypeExcluded = true;

    for (const MatchResult& result : results) {
        if (result.getItem().getId() == lostItem.getId()) {
            originalExcluded = false;
        }

        if (result.getItem().getReportType() == lostItem.getReportType()) {
            sameTypeExcluded = false;
        }
    }

    check(originalExcluded, "Original item is excluded");
    check(sameTypeExcluded, "Same report type is excluded");

    vector<Item> manyItems;

    for (int i = 10; i < 20; i++) {
        manyItems.push_back(Item(i, "Wallet", "Accessories", "Black",
                                 "Black leather wallet", "Library",
                                 "2026-11-28", "found"));
    }

    vector<MatchResult> manyResults = engine.findMatches(lostItem, manyItems);

    check(manyResults.size() == 5,
          "Maximum five matches are returned");

    cout << "------------------------" << endl;
    cout << "Passed: " << passed << endl;
    cout << "Failed: " << failed << endl;

    return failed == 0 ? 0 : 1;
}
