#include "MatchResult.h"
using namespace std;

MatchResult::MatchResult(Item item, double score, double categoryScore, double colorScore,
                double descriptionScore, double locationScore, double dateScore, string matchLabel)
                : item(item), score(score), categoryScore(categoryScore),
                colorScore(colorScore), descriptionScore(descriptionScore),
                locationScore(locationScore), dateScore(dateScore), matchLabel(matchLabel){

                }
Item MatchResult::getItem() const {
    return item;
}
double MatchResult::getScore() const{
    return score;
}
double MatchResult::getCategoryScore() const {
    return categoryScore;
}
double MatchResult::getColorScore() const {
    return colorScore;
}
double MatchResult::getDescriptionScore() const{
    return descriptionScore;
}
double MatchResult::getLocationScore() const {
    return locationScore;
}
double MatchResult::getDateScore() const{
    return dateScore;
}
string MatchResult::getMatchLabel() const{
    return matchLabel;
}