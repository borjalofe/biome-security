# noWeakRandomInSecurityContext

`Math.random()` is predictable, so a token, a salt or a session identifier built from it is guessable. The rule reports a `Math.random()` call that feeds a declaration, an assignment, an object member or a class property whose name carries one of the words `token`, `secret`, `password`, `salt`, `nonce`, `csrf`, `session`, `key` or `id`.

## Severity and config key

Severity `info`: the diagnostic appears in a `biome lint` run and never blocks a build, not even under `--error-on-warnings`. The rule is a name heuristic, so it informs and the human decides whether to act. The config key is `biome-security/noWeakRandomInSecurityContext`.

Because an `info` diagnostic does not change the exit code, the positive fixture job asserts `expectExit: 0` together with its expected lines. `biome lint --error-on-warnings` exits 1 on neither fixture.

## Cases

Each row has a fixture line, so the harness asserts it.

| Case     | Code                                                | Result                                                                     |
| -------- | --------------------------------------------------- | -------------------------------------------------------------------------- |
| positive | `const token = Math.random().toString(36).slice(2)` | reported: the target is named `token`                                      |
| positive | `user.resetToken = Math.random()`                   | reported: an assignment to a property named `resetToken`                   |
| positive | `sessionId: Math.random().toString()`               | reported: an object member named `sessionId`                               |
| positive | `const apiKey = Math.random().toString(36)`         | reported: `key` in the name                                                |
| positive | `const salt = Math.random().toString(36)`           | reported: `salt` in the name                                               |
| positive | `const csrf = Math.random().toString(36)`           | reported: `csrf` in the name                                               |
| positive | `const nonce = Math.random().toString(36)`          | reported: `nonce` in the name                                              |
| positive | `state.id = Math.random()`                          | reported: an assignment to a property named `id`                           |
| positive | `state.secret += Math.random()`                     | reported: the compound assignment form                                     |
| positive | `const sessionToken =` with `Math.random()` below   | reported: the node spans both lines, so the report starts on the name line |
| positive | `id = Math.random()` inside a class body            | reported: a class property named `id`                                      |
| negative | `const jitter = Math.random() * 100`                | not reported: the target name carries none of the words                    |
| negative | `crypto.randomBytes(16)`                            | not reported: no `Math.random()` in the expression                         |
| negative | `const token = crypto.randomUUID()`                 | not reported: the target is named, but the source is `crypto`              |
| negative | `const id = crypto.randomUUID()`                    | not reported: same, for `id`                                               |
| negative | `const tokenBytes = crypto.randomBytes(32)`         | not reported: same, for `randomBytes`                                      |
| negative | `Math.random()` as a statement                      | not reported: no target                                                    |
| negative | `render(Math.random())`                             | not reported: the call is a value, not a target                            |
| negative | `const sample = Math.random() < 0.5`                | not reported: the target name carries none of the words                    |
| positive | `const userId = Math.random().toString(36)`         | reported: the cost of the substring match                                  |
| positive | `const valid = Math.random()`                       | reported: `id` sits inside `valid`                                         |
| positive | `const keyboard = Math.random()`                    | reported: `key` sits inside `keyboard`                                     |
| positive | `const token = () => Math.random()`                 | reported: the rule reads the text, not what the target holds               |

TypeScript reports the same shapes: the rule reads syntax only, and `fixtures/no-weak-random-in-security-context.ts` pins a declaration with a type annotation between the name and the `=`.

The name is matched as a case-insensitive substring, because the words appear in the middle of real identifiers such as `resetToken` and `apiKey`. That is also what makes `userId`, `valid` and `keyboard` report: the rule cannot tell a security name from a longer word that happens to contain one, and GritQL on Biome 2.6.10 has no dataflow to check what the value is used for instead. The rule ships as `info` for this reason.

## What it does not catch

Each silence a fixture can pin has a line in the safe or boundary fixture, so a change in the rule shows up as a failing assert rather than a stale sentence. The rest are named because no fixture can express them.

- A weak value stored under a name outside the list, such as `const value = Math.random()` used later as a token. GritQL has no dataflow, so the connection between the two statements is invisible.
- A `Math.random()` that reaches a target through a call or a `return`: `token.push(Math.random())` and `function makeToken() { return Math.random(); }` stay silent, because the call and the return statement have no target name.
- An aliased source: `const r = Math.random;` and a later `token = r()` stay silent, and so does `token = Math.random` without the call.
- A destructuring declaration, `const { token } = make(Math.random())`, and a shorthand member, `{ token }`: the target position is not an identifier followed by `=` or `:`.
- `crypto.pseudoRandomBytes(...)`, which `noCryptoPrng` covers under its own rule.

## How to fix

Use `crypto.randomUUID()` for an identifier and `crypto.randomBytes(n)` for bytes, then encode the bytes if the target is a string. `Math.random()` stays fine for animation, jitter and sampling.

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. The per-rule name (`lint/plugin/noWeakRandomInSecurityContext`) is accepted but has no effect on Biome 2.6.10 and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: the keyframe animation only needs jitter
const keyframe = Math.random();
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
