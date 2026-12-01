
#ifndef MATCHINGENGINE_H
#define MATCHINGENGINE_H

#include "Item.h"
#include "MatchResult.h"
#include <vector>
using namespace std;

class MatchingEngine {
private:
    void calculateAttributeScores(
        const Item& x,
        const Item& y,
        double& categoryScore,
        double& colorScore,
        double& descriptionScore,
        double& locationScore,
        double& dateScore
    ) const;

    double calculateWeightedScore(
        double categoryScore,
        double colorScore,
        double descriptionScore,
        double locationScore,
        double dateScore
    ) const;

public:
    double calculateSimilarity(const Item& x, const Item& y) const;
    MatchResult calculateMatch(const Item& x, const Item& y) const;
    vector<MatchResult> findMatches(const Item& x, const vector<Item>& v) const;
};

#endif
