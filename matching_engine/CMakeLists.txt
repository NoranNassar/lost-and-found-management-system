
cmake_minimum_required(VERSION 3.16)

project(MatchingEngine LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_library(matching_engine
    src/Item.cpp
    src/MatchResult.cpp
    src/MatchingEngine.cpp
)

target_include_directories(matching_engine PUBLIC include)

add_executable(matching_tests
    tests/matching_tests.cpp
)

target_link_libraries(matching_tests PRIVATE matching_engine)
