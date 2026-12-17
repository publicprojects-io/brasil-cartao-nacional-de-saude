# An alternative to the Makefile:
#   cmake -S . -B build/cmake && cmake --build build/cmake && ctest --test-dir build/cmake
cmake_minimum_required(VERSION 3.16)
project(brasil_cartao_nacional_de_saude LANGUAGES C)

set(CMAKE_C_STANDARD 11)
set(CMAKE_C_STANDARD_REQUIRED ON)
set(CMAKE_C_EXTENSIONS OFF)

add_library(brasil_cartao_nacional_de_saude STATIC src/brasil_cartao_nacional_de_saude.c)
target_include_directories(brasil_cartao_nacional_de_saude PUBLIC ${CMAKE_CURRENT_SOURCE_DIR}/include)
if(NOT MSVC)
  target_compile_options(brasil_cartao_nacional_de_saude PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion)
endif()

include(CTest)
if(BUILD_TESTING)
  add_executable(test_brasil_cartao_nacional_de_saude tests/test_brasil_cartao_nacional_de_saude.c)
  target_link_libraries(test_brasil_cartao_nacional_de_saude PRIVATE brasil_cartao_nacional_de_saude)
  if(NOT MSVC)
    target_compile_options(test_brasil_cartao_nacional_de_saude PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion)
  endif()
  add_test(NAME test_brasil_cartao_nacional_de_saude COMMAND test_brasil_cartao_nacional_de_saude)
endif()
