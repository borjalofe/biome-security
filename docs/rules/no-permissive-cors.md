# noPermissiveCors

A wildcard CORS origin lets any site read the response, and next to credentials it hands every session to whichever page asks. Browsers reject the wildcard-plus-credentials pair, so the wildcard that survives a review is the one that reaches a browser without credentials and still exposes the response.

## Severity and config key

Severity `warn`, the default for every rule in this package: visible in a normal `biome lint` run and blocking only under `--error-on-warnings`, which `biome ci` needs as well: on Biome 2.6.10 a plain `biome ci` exits 0 while it only warns. The config key is `biome-security/noPermissiveCors`.

## Cases

Each row has a fixture line, so the harness asserts it.

| Case     | Code                                                                            | Result                                                        |
| -------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| positive | `app.use(cors({ origin: "*", credentials: true }))`                             | reported                                                      |
| positive | `app.use(cors({ origin: true }))`                                               | reported: the boolean wildcard form                           |
| positive | `res.setHeader("Access-Control-Allow-Origin", "*")`                             | reported                                                      |
| positive | `res.setHeader("access-control-allow-origin", "*")`                             | reported: HTTP header names are case-insensitive              |
| positive | `other.setHeader("Access-Control-Allow-Origin", "*")`                           | reported: one receiver segment, like every rule here          |
| positive | `res.setHeader('Access-Control-Allow-Origin', '*')`                             | reported: either quote style                                  |
| positive | `app.use(cors({ "origin": "*" }))`                                              | reported: a quoted key                                        |
| positive | `app.use(cors({ origin: '*' }))`                                                | reported: either quote style                                  |
| positive | `foo.cors({ origin: "*" })`                                                     | reported: one `identifier.` receiver                          |
| negative | `app.use(cors({ origin: "https://app.example.com" }))`                          | not reported: a concrete origin is the point of the allowlist |
| negative | `app.use(cors(config))`                                                         | not reported: the config is not an inline object literal      |
| negative | `cors({ methods: ["GET"] })`                                                    | not reported: no `origin` key                                 |
| negative | `cors({ origin: ["*"] })`                                                       | not reported: an array is not read as the wildcard            |
| negative | ``cors({ origin: `*` })``                                                       | not reported: a template literal is not a string literal      |
| negative | `setupCors({ origin: "*" })`                                                    | not reported: the callee is anchored to `cors`                |
| negative | `res.setHeader("Access-Control-Allow-Origin", origin)`                          | not reported: a variable value                                |
| negative | `res.setHeader("Access-Control-Allow-Credentials", "true")`                     | not reported: the credentials header is not the origin header |
| negative | `res.setHeader("X-Frame-Options", "*")`                                         | not reported: another header                                  |
| negative | `res.setHeader("Access-Control-Allow-Origin", "*" === allowed ? "*" : allowed)` | not reported: the value must be the literal                   |
| negative | `cors({ origin: () => true })`                                                  | not reported: a function origin is not the wildcard           |
| negative | `res.setHeader("Access-Control-Allow-Origin", base.concat("*"))`                | not reported: the value must be the literal                   |
| negative | `app.server.res.setHeader("Access-Control-Allow-Origin", "*")`                  | not reported: one receiver segment only                       |
| negative | `require("cors")({ origin: "*" })`                                              | not reported: the callee is not a bare name or `x.cors`       |

## What it does not catch

Every silence below that is a single-line shape has a line in the safe fixture, so a change in the rule shows up as a failing assert rather than a stale sentence. The scope exclusion stated last is the one exception, and it says so.

- A config object built elsewhere and passed by variable, which is the common shape in a real application. GritQL has no dataflow.
- An allowlist array (`origin: ["*"]`) or a function origin. Only the string and boolean wildcard report.
- A wildcard spelled as a template literal (`` `*` ``), because the rule reads string literals.
- An `Access-Control-Allow-Origin` value that is an expression rather than a literal, including one built by concatenation.
- A header assembled across functions, or framework-level CORS configuration held in a separate file. Both are out of scope in the issue that specified this rule, and neither is a shape a one-line pattern can see, so no fixture line asserts them.
- A callee reached through more than one receiver segment or through a call, as in `app.cors.use(...)` or `require("cors")({ origin: "*" })`. The callee regex is anchored and admits a bare name or a single `identifier.` receiver.

The issue named the pair of a wildcard origin next to `Access-Control-Allow-Credentials: "true"`. This rule reports the wildcard alone, which is a superset of that pair and the durable half of it: browsers reject the pair, so a wildcard that survives review reaches the browser without credentials and still exposes the response.

## How to fix

Validate the request origin against an allowlist and echo only the matched value:

```js
app.use(cors({ origin: (origin, callback) => callback(null, allowlist.has(origin)) }));
res.setHeader("Access-Control-Allow-Origin", matchedOrigin);
res.setHeader("Vary", "Origin");
```

The `Vary: Origin` header matters as soon as the value depends on the request: without it a shared cache can serve one origin's response to another.

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. The per-rule name (`lint/plugin/noPermissiveCors`) is accepted but has no effect on Biome 2.6.10 and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: this endpoint is public and read-only by design
res.setHeader("Access-Control-Allow-Origin", "*");
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
