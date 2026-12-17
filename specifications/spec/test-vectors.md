---
title: "Test vectors: National Health Card (CNS) (Brazil)"
identifier: brasil-cartao-nacional-de-saude
version: 0.1.0
status: accepted
---

# Test vectors: National Health Card (CNS) (Brazil)

Every row is a test that an implementation MUST pass ([REQ-30](requirements.md#req-30),
[REQ-31](requirements.md#req-31)). The same vectors are in
[test-vectors.json](../test-vectors.json). Each comes from the reference implementation's
documentation and tests and is checked against it. Inputs are shown in backticks;
"(empty string)" is the empty string, and `\|` stands for a vertical bar.

## Worked examples

`Expected` is `Ok` (valid) or the error kind `validate(input)` reports. `Compact form` is
`compact(input)`.

| ID | Input | Expected | Compact form |
|---|---|---|---|
| <a id="tv-1"></a>TV-1 | `700 0000 0000 0005` | `Ok` | `700000000000005` |
| <a id="tv-2"></a>TV-2 | `700000000000006` | `Checksum` | `700000000000006` |
| <a id="tv-3"></a>TV-3 | `300000000000005` | `Structure` | `300000000000005` |
| <a id="tv-4"></a>TV-4 | `70000000000000` | `Length` | `70000000000000` |
| <a id="tv-5"></a>TV-5 | `§00 0000 0000 0005` | `Characters` | `§00000000000005` |

## Compact examples

| ID | Input | `compact(input)` |
|---|---|---|
| <a id="cv-1"></a>CV-1 | `700 0000 0000 0005` | `700000000000005` |
