
cmake_minimum_required(VERSION 3.16)

project(MatchingEngine LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(Python 3.12 REQUIRED COMPONENTS Interpreter Development.Module)
find_package(pybind11 CONFIG REQUIRED)

add_library(matching_engine
    src/Item.cpp
    src/MatchResult.cpp
    src/MatchingEngine.cpp
)

target_include_directories(matching_engine PUBLIC include)

set_target_properties(matching_engine PROPERTIES POSITION_INDEPENDENT_CODE ON)

add_executable(matching_tests
    tests/matching_tests.cpp
)

target_link_libraries(matching_tests PRIVATE matching_engine)

pybind11_add_module(matching_module
    bindings/bindings.cpp
)

target_link_libraries(matching_module PRIVATE matching_engine)
