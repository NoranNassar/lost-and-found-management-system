#ifndef MATCHINGENGINE_H
#define MATCHINGENGINE_H
#include "Item.h"
#include "MatchResult.h"
#include <vector>
using namespace std;

class MatchingEngine{
    public:
    double calculateSimilarity(const Item& x, const Item& y);
    MatchResult calculateMatch(const Item& x, const Item& y);
    vector<MatchResult> findMatches(const Item& x, const vector<Item>& v);
};

#endif