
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
                  "Different date", "found");

    Item differentItem(4, "Bottle", "Bottle", "Blue",
                       "Plastic bottle", "Cafeteria",
                       "2026-11-27", "found");

    Item sameTypeItem(5, "Wallet", "Accessories", "Black",
                      "Black leather wallet", "Library",
                      "2026-11-28", "lost");

    cout << "Matching Engine Tests" << endl;
    cout << "------------------------" << endl;

    check(engine.calculateSimilarity(lostItem, exactMatch) == 100,
          "Exact match returns 100");

    check(engine.calculateSimilarity(lostItem, differentItem) == 0,
          "Different attributes return 0");

    MatchResult exactResult = engine.calculateMatch(lostItem, exactMatch);

    check(exactResult.getMatchLabel() == "High Potential Match",
          "Correct high potential match label");

    check(exactResult.getCategoryScore() == 100 &&
          exactResult.getColorScore() == 100 &&
          exactResult.getDescriptionScore() == 100 &&
          exactResult.getLocationScore() == 100 &&
          exactResult.getDateScore() == 100,
          "Individual attribute scores are correct");

    vector<Item> items = {
        exactMatch,
        partialMatch,
        differentItem,
        sameTypeItem
    };

    vector<MatchResult> results = engine.findMatches(lostItem, items);
    for (const MatchResult& result : results) {
    cout << "ID: " << result.getItem().getId()
         << " | Type: " << result.getItem().getReportType()
         << " | Score: " << result.getScore() << endl;
}

    check(results.size() == 2,
          "Only qualifying opposite-type matches are returned");

    check(results.size() > 0 &&
          results[0].getItem().getId() == 2,
          "Highest-scoring match appears first");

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
