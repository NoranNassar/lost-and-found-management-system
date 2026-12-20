
#include <pybind11/pybind11.h>
#include <pybind11/stl.h>
#include "Item.h"
#include "MatchResult.h"
#include "MatchingEngine.h"

namespace py = pybind11;

PYBIND11_MODULE(matching_module, m) {

    py::class_<Item>(m, "Item")
        .def(py::init<int, string, string, string, string, string, string, string>())
        .def("get_id", &Item::getId)
        .def("get_name", &Item::getName)
        .def("get_category", &Item::getCategory)
        .def("get_color", &Item::getColor)
        .def("get_description", &Item::getDescription)
        .def("get_location", &Item::getLocation)
        .def("get_date", &Item::getDate)
        .def("get_report_type", &Item::getReportType);

    py::class_<MatchResult>(m, "MatchResult")
        .def("get_item", &MatchResult::getItem)
        .def("get_score", &MatchResult::getScore)
        .def("get_category_score", &MatchResult::getCategoryScore)
        .def("get_color_score", &MatchResult::getColorScore)
        .def("get_description_score", &MatchResult::getDescriptionScore)
        .def("get_location_score", &MatchResult::getLocationScore)
        .def("get_date_score", &MatchResult::getDateScore)
        .def("get_match_label", &MatchResult::getMatchLabel);

    py::class_<MatchingEngine>(m, "MatchingEngine")
        .def(py::init<>())
        .def("calculate_similarity", &MatchingEngine::calculateSimilarity)
        .def("calculate_match", &MatchingEngine::calculateMatch)
        .def("find_matches", &MatchingEngine::findMatches);
}
