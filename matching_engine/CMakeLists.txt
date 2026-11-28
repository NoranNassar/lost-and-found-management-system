
cmake_minimum_required(VERSION 3.16)

project(MatchingEngine LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(matching_engine
    src/main.cpp
    src/Item.cpp
    src/MatchResult.cpp
    src/MatchingEngine.cpp
)

target_include_directories(matching_engine PRIVATE include)
