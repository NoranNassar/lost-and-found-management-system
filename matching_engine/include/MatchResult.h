#ifndef MATCHRESULT_H
#define MATCHRESULT_H
#include <string>
#include "Item.h"
using namespace std;

class MatchResult {
private:
    Item item;
    double score, categoryScore, colorScore, descriptionScore, locationScore, dateScore;
    string matchLabel;

public:
    MatchResult(Item item, double score, double categoryScore, double colorScore,
                double descriptionScore, double locationScore, double dateScore, string matchLabel);

    Item getItem() const;
    double getScore() const;
    double getCategoryScore() const;
    double getColorScore() const;
    double getDescriptionScore() const;
    double getLocationScore() const;
    double getDateScore() const;
    string getMatchLabel() const;
};

#endif
