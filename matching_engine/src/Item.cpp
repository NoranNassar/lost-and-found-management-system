#include "Item.h"
using namespace std;

Item::Item(int id, string name, string category, string color,
           string description, string location, string date, string reportType)
    : id(id), name(name), category(category), color(color),
      description(description), location(location), date(date),
      reportType(reportType) {
}

int Item::getId() const {
    return id;
}
string Item::getCategory() const {
    return category;
}
string Item::getColor() const {
    return color;
}
string Item::getDate() const {
    return date;
}
string Item::getDescription() const {
    return description;
}
string Item::getLocation() const {
    return location;
}
string Item::getName() const {
    return name;
}
string Item::getReportType() const {
    return reportType;
}