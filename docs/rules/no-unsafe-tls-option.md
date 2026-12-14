# noUnsafeTlsOption

`rejectUnauthorized: false` accepts any certificate on the connection it configures, and `NODE_TLS_REJECT_UNAUTHORIZED=0` turns validation off for every connection in the process. Either one makes the traffic readable and rewritable by whoever sits in the path.

## Severity and config key

Severity `warn`, the default for every rule in this package: visible in a normal `biome lint` run and blocking only under `--error-on-warnings`, which `biome ci` needs as well: on Biome 2.6.10 a plain `biome ci` exits 0 while it only warns. The config key is `biome-security/noUnsafeTlsOption`.

## Cases

Each row has a fixture line, so the harness asserts it.

| Case     | Code                                                              | Result                                                                              |
| -------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| positive | `https.request(url, { rejectUnauthorized: false })`               | reported                                                                            |
| positive | `new https.Agent({ rejectUnauthorized: false })`                  | reported                                                                            |
| positive | `const options = { rejectUnauthorized: false }`                   | reported: any object literal, no known callee required                              |
| positive | `new https.Agent({ keepAlive: true, rejectUnauthorized: false })` | reported: other members do not hide the option                                      |
| positive | `connect(url, { rejectUnauthorized: false })`                     | reported: the receiver is unconstrained, so any call gets the same treatment        |
| positive | `{ "rejectUnauthorized": false }`                                 | reported                                                                            |
| positive | `{ 'rejectUnauthorized': false }`                                 | reported: the key matches in either quote style                                     |
| positive | `process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0"`                  | reported                                                                            |
| positive | `process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'`                  | reported                                                                            |
| positive | `process.env.NODE_TLS_REJECT_UNAUTHORIZED = 0`                    | reported: the numeric zero disables validation just as the string does              |
| negative | `{ rejectUnauthorized: true }`                                    | not reported                                                                        |
| negative | `{ rejectUnauthorized: enforce ? false : true }`                  | not reported: the value is not the boolean literal                                  |
| negative | `{ rejectUnauthorized }`                                          | not reported: shorthand carries no literal                                          |
| negative | `{ rejectUnauthorized: (false) }`                                 | not reported: the parenthesized value is a different node                           |
| negative | `{ rejectUnauthorized: Boolean(0) }`                              | not reported: a call, and no dataflow to evaluate it                                |
| negative | `{ rejectUnauthorized: settings.rejectUnauthorized }`             | not reported: a member expression is not the boolean literal                        |
| negative | `{ rejectUnauthorizedx: false }`                                  | not reported: the name is anchored                                                  |
| negative | `agentOptions.rejectUnauthorized = false`                         | not reported: the rule reads object literals and the switch, not member assignments |
| negative | `process.env.NODE_TLS_REJECT_UNAUTHORIZED = "1"`                  | not reported                                                                        |
| negative | `process.env.NODE_TLS_REJECT_UNAUTHORIZED = false`                | not reported: only the string and numeric zero literals are covered                 |
| negative | `process.env["NODE_TLS_REJECT_UNAUTHORIZED"] = "0"`               | not reported: the computed key is not the dot form the rule anchors                 |
| negative | `other.env.NODE_TLS_REJECT_UNAUTHORIZED = "0"`                    | not reported: the rule anchors `process.env`                                        |
| negative | `const current = process.env.NODE_TLS_REJECT_UNAUTHORIZED`        | not reported: a read, not a write                                                   |

## What it does not catch

Every silence below has a line in the safe fixture, so a change in the rule shows up as a failing assert rather than a stale sentence.

- `agentOptions.rejectUnauthorized = false` on an object built earlier: the rule reads object literals and the process switch, not member assignments.
- A value assembled at runtime, as in `{ rejectUnauthorized: settings.rejectUnauthorized }`. GritQL has no dataflow, so the value never reaches the rule.
- The switch written through a computed key, or on an object other than `process.env`.
- A parenthesized `(false)`, because the value is no longer the boolean literal node.
- Sanitizers and wrappers: the rule reports the sink, not the flow, so a helper around the same value still reports.

Rule silence is not semantic safety: `Boolean(0)` and a ternary can still evaluate to `false` at runtime, and the fixture pins only what the rule can see.

## How to fix

Trust the certificate's issuer instead of switching verification off:

```js
https.request(url, { ca: fs.readFileSync("ca.pem") });
```

For the process switch, delete the assignment rather than replacing it: a per-connection `ca` covers the case it was set for, and the switch also covers connections you did not mean to change.

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. Measured on Biome 2.6.10, the per-rule name (`lint/plugin/noUnsafeTlsOption`) is accepted but has no effect, and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: the local development proxy presents a self-signed certificate
https.request(proxyUrl, { rejectUnauthorized: false });
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
