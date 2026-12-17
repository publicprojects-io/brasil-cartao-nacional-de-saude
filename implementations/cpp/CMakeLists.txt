cmake_minimum_required(VERSION 3.16)

project(brasil_cartao_nacional_de_saude
  VERSION 0.1.1
  DESCRIPTION "Validate the National Health Card (CNS) of Brazil"
  HOMEPAGE_URL "https://github.com/publicprojects-io/brasil-cartao-nacional-de-saude/tree/main/implementations/cpp"
  LANGUAGES CXX)

include(GNUInstallDirs)

# The header-only library: link publicprojects::brasil_cartao_nacional_de_saude to get the include path and C++17.
add_library(brasil_cartao_nacional_de_saude INTERFACE)
add_library(publicprojects::brasil_cartao_nacional_de_saude ALIAS brasil_cartao_nacional_de_saude)
target_include_directories(brasil_cartao_nacional_de_saude INTERFACE
  $<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}/include>
  $<INSTALL_INTERFACE:${CMAKE_INSTALL_INCLUDEDIR}>)
target_compile_features(brasil_cartao_nacional_de_saude INTERFACE cxx_std_17)

# cmake --install puts the header and a package configuration in place, so that
# find_package(brasil_cartao_nacional_de_saude CONFIG REQUIRED) provides publicprojects::brasil_cartao_nacional_de_saude.
install(TARGETS brasil_cartao_nacional_de_saude EXPORT brasil_cartao_nacional_de_saude-targets)
install(DIRECTORY include/ DESTINATION ${CMAKE_INSTALL_INCLUDEDIR})
install(EXPORT brasil_cartao_nacional_de_saude-targets
  FILE brasil_cartao_nacional_de_saudeConfig.cmake
  NAMESPACE publicprojects::
  DESTINATION ${CMAKE_INSTALL_LIBDIR}/cmake/brasil_cartao_nacional_de_saude)

# The tests build only when this is the top-level project, not when it is fetched by another.
if(CMAKE_SOURCE_DIR STREQUAL CMAKE_CURRENT_SOURCE_DIR)
  option(BUILD_TESTING "Build the tests" ON)
  if(BUILD_TESTING)
    enable_testing()
    add_executable(test_brasil_cartao_nacional_de_saude tests/test_brasil_cartao_nacional_de_saude.cpp tests/second_unit.cpp)
    target_link_libraries(test_brasil_cartao_nacional_de_saude PRIVATE publicprojects::brasil_cartao_nacional_de_saude)
    set_target_properties(test_brasil_cartao_nacional_de_saude PROPERTIES CXX_EXTENSIONS OFF)
    if(MSVC)
      target_compile_options(test_brasil_cartao_nacional_de_saude PRIVATE /W4 /WX /utf-8)
    else()
      target_compile_options(test_brasil_cartao_nacional_de_saude PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion -Wshadow)
    endif()
    add_test(NAME test_brasil_cartao_nacional_de_saude COMMAND test_brasil_cartao_nacional_de_saude)
  endif()
endif()
