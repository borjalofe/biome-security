# noInvisibleCharacters

Zero-width characters and bidirectional controls make a reader see one thing and the runtime do another, the trojan source class of bug. U+202A to U+202E reorder how text looks without changing what it is; U+200B, U+200C, U+200D, U+2060 and U+FEFF are invisible, so two different identifiers can look identical in a review.

## Severity and config key

Severity `warn`, the default for every rule in this package. A plain `biome lint` run reports it without failing; `biome lint --error-on-warnings`, which the CI gate uses, exits 1. The config key is `biome-security/noInvisibleCharacters`.

## Cases

| Case     | Code                                 | Result                       |
| -------- | ------------------------------------ | ---------------------------- |
| positive | `const ad\u200Cmin = 1`              | reported: identifier binding |
| positive | `import x from "./pay\u202Eload.js"` | reported: module specifier   |
| negative | `const admin = 1`                    | not reported                 |
| negative | `import x from "./payload.js"`       | not reported                 |

Two rows of the issue's own table could not be pinned, and both were measured before the fixtures were written.

- `const ad\u200Bmin = 1` is a parse error, not a rule finding: U+200B is not an identifier character in JavaScript, so Biome's parser reports it and the identifier never reaches a plugin. The same holds for U+2060 and U+202A to U+202E in that position. Only the two joiners U+200C and U+200D parse inside an identifier, which is why the identifier rows above use them.
- `// comment with U+200B hidden` is out of reach: Biome has no comment node, `JsComment()` does not compile, and no other matcher reports a comment line. The issue's Out of scope clause allows narrowing the scope to identifiers and strings, and the narrowing is recorded on the issue.

The rest of the positive fixture (`fixtures/no-invisible-characters.js`) pins the covered shapes:

| Case     | Code                                       | Result                             |
| -------- | ------------------------------------------ | ---------------------------------- |
| positive | `const ok\u200Cay = 1`                     | reported: binding with U+200C      |
| positive | `const jo\u200Din = 2`                     | reported: binding with U+200D      |
| positive | `import y from "./pl\u200Bain.js"`         | reported: specifier with U+200B    |
| positive | `import z from "./b\uFEFFom.js"`           | reported: specifier with U+FEFF    |
| positive | `const m = await import("./d\u2060yn.js")` | reported: dynamic import specifier |
| positive | `const r = require("./r\u202Deq.js")`      | reported: CommonJS specifier       |

The boundary fixture (`fixtures/no-invisible-characters.boundary.js`) pins where the plugin reaches and where it stops:

| Case     | Code                             | Result                                                     |
| -------- | -------------------------------- | ---------------------------------------------------------- |
| positive | `const plain = ad\u200Cmin`      | reported: identifier reference, not only a binding         |
| negative | `const o = { "k\u200Bey": 1 }`   | not reported: an object key is not a module specifier      |
| negative | a tagged template holding U+200C | not reported: a template literal is not a module specifier |
| negative | `// comment with \u200B hidden`  | not reported: comments are outside the scope               |

The safe fixture (`fixtures/no-invisible-characters.safe.js`) pins the rest of the silence: an ordinary import specifier, an ordinary identifier, a plain string literal holding U+200B, a template literal holding it, and a `require` call with a clean path.

## What it does not catch

- Comments of either kind, which no GritQL plugin can see on Biome 2.6.10.
- A plain string literal, a template literal and an object key, even when they hold an invisible character. Only module specifiers are in scope.
- U+200B, U+2060, U+FEFF and the bidi controls inside an identifier: Biome fails to parse there, so there is no identifier to report.
- Characters outside the listed set, such as U+180E, U+00AD or the tag characters of U+E0000, and any invisible character built at runtime by a string escape in another file. There is no cross-file resolution and no dataflow.

## How to fix

Delete the character. When a legitimate string needs one, write it as an explicit escape and say why in a comment, so the source stays readable:

```js
// The vendor spec puts a zero-width joiner between the two halves of the key prefix.
const prefix = "pay\u200Dload";
```

## Suppressing a report

Severity `warn` is blocking under `--error-on-warnings`, so a suppression is how you keep a reviewed, deliberate character in the build. A plugin diagnostic is suppressed with the `lint/plugin` category; the per-rule name (`lint/plugin/noInvisibleCharacters`) is accepted but has no effect on Biome 2.6.10 and Biome warns about it:

```js
// biome-ignore lint/plugin: the vendor spec puts a zero-width joiner here, see the ADR
const prefix = "pay\u200Dload";
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line, so keep the reason specific.
