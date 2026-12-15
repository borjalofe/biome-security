# noTimingUnsafeCompare

`===`, `!==`, `==` and `!=` stop at the first differing byte, so the time a check takes leaks how many leading bytes matched. The primitive that does not leak is `crypto.timingSafeEqual`. Biome 2.6.10 has no rule that looks at comparison operands by name.

## Severity and config key

Severity `info`, which never changes an exit code: not on a plain `biome lint` run, and not under `--error-on-warnings` either. The rule informs and the human decides. On Biome 2.6.10 a plain `biome ci` exits 0 on a warning and only `--error-on-warnings` turns one into a failing check, so this rule stays non-blocking under both. The config key is `biome-security/noTimingUnsafeCompare`.

The issue's Acceptance clause asks for exit 1 on the positive fixture; the Scope clause sets severity `info` and says the rule never blocks a build, not even with `--error-on-warnings`. Scope wins, the harness asserts exit 0 everywhere, and the deviation is recorded on the issue.

## Cases

Each row has a fixture line, so the harness asserts it.

| Case     | Code                                | Result                                        |
| -------- | ----------------------------------- | --------------------------------------------- |
| positive | `if (token === expected)`           | reported                                      |
| positive | `if (receivedSignature == stored)`  | reported                                      |
| negative | `if (crypto.timingSafeEqual(a, b))` | not reported: a call is not a comparison node |
| negative | `if (name === "admin")`             | not reported: no operand reads like a secret  |

The rest of the positive fixture pins the four operators and both operand positions:

| Case     | Code                               | Result                                      |
| -------- | ---------------------------------- | ------------------------------------------- |
| positive | `if (password !== stored)`         | reported: `!==`                             |
| positive | `if (secret != expected)`          | reported: `!=`                              |
| positive | `if (hash === expected)`           | reported: `hash`                            |
| positive | `if (mac == stored)`               | reported: `mac`                             |
| positive | `if (stored === token)`            | reported: the secret name sits on the right |
| positive | `if (expected !== hmac)`           | reported: `hmac`, right side                |
| positive | `const ok = password === expected` | reported: outside an `if`                   |

The boundary fixture (`fixtures/no-timing-unsafe-compare.boundary.js`), the chained fixture (`fixtures/no-timing-unsafe-compare.chain.js`) and the safe fixture (`fixtures/no-timing-unsafe-compare.safe.js`) pin every navigation below:

| Case     | Code                                          | Result                                                                                                         |
| -------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| positive | `if (session.hash === expected)`              | reported: the name is a substring of the node text, not an identifier lookup                                   |
| positive | `if (token === expected && value === stored)` | reported once: the `&&` node does not match, the `===` child does                                              |
| positive | `if (value === "token")`                      | reported: a string literal whose content spells the word counts                                                |
| positive | `if (token.length === 32)`                    | reported: a member access on a secret-named object                                                             |
| positive | `if (tokens === expected)`                    | reported: the name is a substring, so a plural matches too                                                     |
| positive | `if (expected === token)`                     | reported: both positions in the second operator shape                                                          |
| negative | `if (a !== b)`                                | not reported: no secret-looking name                                                                           |
| negative | `if (value == null)`                          | not reported: no secret-looking name                                                                           |
| negative | `if (limit < 20)`                             | not reported: `<` is outside the scope                                                                         |
| negative | `if (token === "x=1")`                        | not reported: the side class excludes `=`, so a literal holding one breaks the match                           |
| positive | `if (token === expected === value)`           | reported once, through the inner `===` node: the outer node holds two operators, so the side class excludes it |
| negative | `if (x === y === token)`                      | not reported: the inner comparison carries no secret name and the outer node holds two operators               |
| negative | `const macAddress = value`                    | not reported: no comparison on the line, whatever the name                                                     |
| negative | `return compare(a, b)`                        | not reported: a call, not a comparison                                                                         |

The TypeScript fixture (`fixtures/no-timing-unsafe-compare.ts`) covers the typed form: `return token === expected;` reports on line 2.

## What it does not catch

Every silence below that one line can express has a line in the safe or boundary fixture, so a change in the rule shows up as a failing assert rather than a stale sentence.

- A comparison whose operands carry no secret-looking name. This name-based heuristic is the main gap: code that names the secret `a`, `value` or `expected` alone is invisible, and no amount of pattern work over names closes it. This is why the rule ships as `info`.
- `crypto.timingSafeEqual(a, b)` is a call, so it is never reported. Neither is any other helper, including a wrapper that a codebase already has.
- `<`, `>`, `<=` and `>=`, which are outside the scope of the issue, and a comparison whose side carries `=` in a literal, as in `token === "x=1"`. All four comparisons have a line in the safe fixture.
- The name is a substring test on the whole node text. `tokens` and `macAddress` match, `session.hash` matches, a member like `token.length` matches, and a string literal whose content spells the word matches too. It is a hint, not an identifier lookup: read each report before acting on it.
- Anything that moves the comparison behind a helper function or into another file: the safe fixture calls a helper, and a comparison in another file has no single line to pin. There is no cross-file resolution and no dataflow.

## How to fix

Compare equal-length buffers with `crypto.timingSafeEqual`, and hash both sides first when their lengths can differ:

```js
import { timingSafeEqual, createHash, randomBytes } from "node:crypto";

export function sameToken(token, expected) {
  const digest = (value) => createHash("sha256").update(String(value)).digest();
  return timingSafeEqual(digest(token), digest(expected));
}
```

## Suppressing a report

Because the rule is `info`, it never fails a build, so a suppression is only useful to silence a report you decided not to act on. A plugin diagnostic is suppressed with the `lint/plugin` category; the per-rule name (`lint/plugin/noTimingUnsafeCompare`) is accepted but has no effect on Biome 2.6.10 and Biome warns about it:

```js
// biome-ignore lint/plugin: comparison of two public identifiers, not a secret
if (name === "admin") return false;
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line, so keep the reason specific.
