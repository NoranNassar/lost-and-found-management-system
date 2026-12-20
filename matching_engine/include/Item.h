#ifndef ITEM_H
#define ITEM_H
#include <string>
 using namespace std;

 class Item{
    private:
    int id;
    string name, category, color, description, location, date, reportType;
    
    public:
    Item(int id, string name, string category, string color,
         string description, string location, string date, string reportType);

    int getId() const;
    string getName() const;
    string getCategory() const;
    string getColor() const;
    string getDescription() const;
    string getLocation() const;
    string getDate() const;
    string getReportType() const;

 };
 #endif