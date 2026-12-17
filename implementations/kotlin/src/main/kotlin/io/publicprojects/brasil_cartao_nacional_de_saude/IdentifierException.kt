package io.publicprojects.brasil_cartao_nacional_de_saude

/**
 * Thrown by [BrasilCartaoNacionalDeSaude.parse] for a value that [BrasilCartaoNacionalDeSaude.validate] rejects. Its [kind] names the rule
 * broken and its message is that rule's [ErrorKind.description]; neither contains any part of the
 * input, so it is safe to log.
 *
 * @property kind The rule the value broke.
 */
class IdentifierException(val kind: ErrorKind) : IllegalArgumentException(kind.description)
