# noDynamicRegexp

`new RegExp(pattern)` and `RegExp(pattern)` with a pattern that is not a literal let whoever supplies the input choose alternation, anchors and nesting. That widens what the check accepts and is the usual first half of a ReDoS attack. The rule reports both constructions when the first argument is not a literal.

## Severity and config key

Severity `warn`, the default for every rule in this package: visible in a normal `biome lint` run, blocking only under `--error-on-warnings`, which `biome ci` needs as well: on Biome 2.6.10 a plain `biome ci` exits 0 while it only warns. The config key is `biome-security/noDynamicRegexp`.

## Cases

Each row has a fixture line, so the harness asserts it.

| Case     | Code                                        | Result                                                                           |
| -------- | ------------------------------------------- | -------------------------------------------------------------------------------- |
| positive | `new RegExp(payload)`                       | reported: the pattern is a variable                                              |
| positive | ``RegExp(`^${prefix}`)``                    | reported: a template with a substitution is not a literal                        |
| positive | `new RegExp(pattern, flags)`                | reported: the flags argument does not change the pattern test                    |
| positive | `RegExp(getPattern(x))`                     | reported: the pattern comes from a call                                          |
| positive | `new RegExp("a" + b)`                       | reported: a literal concatenated with something is not a literal                 |
| positive | `RegExp(payload).test(value)`               | reported once: the result is used again                                          |
| positive | `new RegExp(payload).test(value)`           | reported once: the new-expression ends at its own closing paren                  |
| positive | `new RegExp(getPattern(x).toString())`      | reported: the `new` branch carries no chain guard                                |
| positive | `new RegExp(escapeRegExp(input))`           | reported: the rule reports the sink, so escaping first still reports             |
| positive | `RegExp(payload, flags).exec(v)`            | reported once: the flags argument and the chain do not add a second diagnostic   |
| positive | `foo(new RegExp(payload))`                  | reported once: nesting the construction inside a call                            |
| positive | `const t = new RegExp(payload).test(value)` | reported once: the new-expression ends at its own closing paren                  |
| positive | `RegExp(other).test(value)`                 | reported once: the chain guard keeps the outer call out                          |
| negative | `new RegExp("^[a-z]+$")`                    | not reported: a quoted literal                                                   |
| negative | `/^[a-z]+$/.test(value)`                    | not reported: a regex literal                                                    |
| negative | ``new RegExp(`^[a-z]+$`)``                  | not reported: a template with no substitution                                    |
| negative | `x.RegExp(payload)`                         | not reported: the callee needs the bare `RegExp` name                            |
| negative | `RegExp(getPattern(x).toString())`          | not reported: the call branch skips a text holding a chain after a closing paren |
| negative | `new RegExp()`                              | not reported: no argument at all                                                 |
| negative | `const redos = /^(a+)+$/`                   | not reported: a literal pattern, as the ReDoS gap says                           |
| negative | `globalThis.RegExp(payload)`                | not reported: the callee needs the bare `RegExp` name                            |
| negative | `window.RegExp(payload)`                    | not reported: same receiver boundary                                             |
| negative | `const R = RegExp; R(payload)`              | not reported: the constructor was aliased into a variable                        |

The first argument counts as non-literal when it starts with an identifier, a bracket, a brace or a paren, when it is a template holding a substitution, or when it is a string literal concatenated with something. A quoted literal, a template with no substitution and no argument at all stay silent.

The call branch also skips a call whose text holds `).`, which is what keeps `RegExp(payload).test(value)` at one diagnostic instead of two. The cost is the row above: a chain inside the argument, such as `RegExp(getPattern(x).toString())`, stays silent. The `new` branch needs no such guard, because the new-expression node ends at its own closing paren.

TypeScript reports the same shapes: the rule reads syntax only, and `fixtures/no-dynamic-regexp.ts` pins a construction and a literal.

## What it does not catch

The silences a fixture can pin have a line in the safe or silences fixture, so a change in the rule shows up as a failing assert rather than a stale sentence. The rest are named because no fixture can express them.

- A chain inside the argument of a bare call: `RegExp(getPattern(x).toString())` stays silent, because the guard that stops the double report also excludes that text. `new RegExp(getPattern(x).toString())` still reports, since the `new` branch carries no guard.
- ReDoS complexity: a literal pattern that backtracks badly, such as `/^(a+)+$/`, is not reported. Biome has no rule for it and GritQL cannot measure a pattern's complexity.
- A receiver that is not the bare name: `globalThis.RegExp(payload)` and `window.RegExp(payload)` stay silent, the same one-segment boundary every rule in this package keeps.
- An alias taken before use: `const R = RegExp; R(payload)` stays silent, because the callee is a variable.
- A pattern assembled in one place and passed in from another, a class field, or another file. GritQL has no dataflow.
- A pattern that was escaped first: the rule reports the sink, not the flow, so `new RegExp(escapeRegExp(input))` reports too. That is the intended cost, since the escape is what has to be reviewed.

## How to fix

Escape the input before it reaches the pattern, or use `includes` when a real pattern is not needed:

```js
const safe = input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pattern = new RegExp(`^${safe}$`);
```

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. The per-rule name (`lint/plugin/noDynamicRegexp`) is accepted but has no effect on Biome 2.6.10 and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: the pattern is built from a constant table that no user input reaches
const pattern = new RegExp(table[name]);
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
