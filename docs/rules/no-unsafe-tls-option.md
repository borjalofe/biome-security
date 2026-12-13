# noUnsafeTlsOption

`rejectUnauthorized: false` accepts any certificate on the connection it configures, and `NODE_TLS_REJECT_UNAUTHORIZED=0` turns validation off for every connection in the process. Either one makes the traffic readable and rewritable by whoever sits in the path.

## Severity and config key

Severity `warn`, the default for every rule in this package: visible in a normal `biome lint` run and blocking only under `--error-on-warnings` or `biome ci`. The config key is `biome-security/noUnsafeTlsOption`.

## Cases

| Case     | Code                                                              | Result                                                                 |
| -------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------- |
| positive | `https.request(url, { rejectUnauthorized: false })`               | reported                                                               |
| positive | `new https.Agent({ rejectUnauthorized: false })`                  | reported                                                               |
| positive | `const options = { rejectUnauthorized: false }`                   | reported: any object literal, no known callee required                 |
| positive | `new https.Agent({ keepAlive: true, rejectUnauthorized: false })` | reported: other members do not hide the option                         |
| positive | `{ "rejectUnauthorized": false }`                                 | reported: the key matches in either quote style                        |
| positive | `process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0"`                  | reported                                                               |
| positive | `process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'`                  | reported                                                               |
| positive | `process.env.NODE_TLS_REJECT_UNAUTHORIZED = 0`                    | reported: the numeric zero disables validation just as the string does |
| negative | `{ rejectUnauthorized: true }`                                    | not reported                                                           |
| negative | `{ rejectUnauthorized: enforce ? false : true }`                  | not reported: the value is not the boolean literal                     |
| negative | `{ rejectUnauthorized }`                                          | not reported: shorthand carries no literal                             |
| negative | `{ rejectUnauthorized: (false) }`                                 | not reported: the parenthesized value is a different node              |
| negative | `{ rejectUnauthorized: Boolean(0) }`                              | not reported: a call, and no dataflow to evaluate it                   |
| negative | `{ rejectUnauthorizedx: false }`                                  | not reported: the name is anchored                                     |
| negative | `process.env.NODE_TLS_REJECT_UNAUTHORIZED = "1"`                  | not reported                                                           |
| negative | `process.env.NODE_TLS_REJECT_UNAUTHORIZED = false`                | not reported: the scope names the two zero forms                       |
| negative | `const current = process.env.NODE_TLS_REJECT_UNAUTHORIZED`        | not reported: a read, not a write                                      |

## What it does not catch

- `options.rejectUnauthorized = false` on an object built earlier: the rule reads object literals and the process switch, not member assignments.
- The same option assembled at runtime, from a config file or an environment object. GritQL has no dataflow, so the value never reaches the rule.
- The switch written through a computed key, or on an object other than `process.env`.
- A parenthesized `(false)`, because the value is no longer the boolean literal node. The safe fixture pins that silence rather than leaving it to chance.
- Sanitizers and wrappers: the rule reports the sink, not the flow, so a helper around the same value still reports.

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
