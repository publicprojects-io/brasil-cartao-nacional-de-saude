// A second translation unit that includes the header. The test program links it with
// test_brasil_cartao_nacional_de_saude.cpp, which proves that every function in the header is inline: a function that
// is not would be defined twice and fail to link.

#include <publicprojects/brasil_cartao_nacional_de_saude.hpp>

#include <string_view>

bool second_unit_is_valid(std::string_view value);

bool second_unit_is_valid(std::string_view value) {
    return publicprojects::brasil_cartao_nacional_de_saude::is_valid(value);
}
