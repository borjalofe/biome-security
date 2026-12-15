# noInsecureUrlLiteral

A plaintext `http://` URL to a real host sends credentials and payloads in the clear, and a provided URL literal is where that usually enters a codebase. The rule reports a string literal that starts with `http://` or `ftp://` when the host is not a loopback address.

## Severity and config key

Severity `info`, the only rule in this package that uses it: the diagnostic appears in a `biome lint` run and never blocks a build, not even under `--error-on-warnings`. That is deliberate: the signal is weak and noisy, so the rule informs and the human decides whether to act. The config key is `biome-security/noInsecureUrlLiteral`.

Because an `info` diagnostic does not change the exit code, the positive fixture job asserts `expectExit: 0` together with its expected lines. `biome lint --error-on-warnings` exits 1 on neither fixture.

## Cases

Each row has a fixture line, so the harness asserts it.

| Case     | Code                                    | Result                                                                                     |
| -------- | --------------------------------------- | ------------------------------------------------------------------------------------------ |
| positive | `"http://api.example.com/v1"`           | reported: an `http` literal to a real host                                                 |
| positive | `fetch("http://internal.corp/token")`   | reported: the literal is the signal, wherever it is used                                   |
| positive | `'ftp://files.example.com/x.txt'`       | reported: `ftp` is in the scheme list                                                      |
| positive | `"http://user:pass@api.example.com/v1"` | reported: userinfo in front of the host does not hide it                                   |
| positive | `"http://localhostish.example.com/x"`   | reported: the host is not one of the three loopback names                                  |
| positive | `"http://example.com"`                  | reported: a bare host with no path                                                         |
| negative | `"https://api.example.com/v1"`          | not reported: `https` is not in the scheme list                                            |
| negative | `"http://localhost:3000/dev"`           | not reported: the loopback exception                                                       |
| negative | `"http://127.0.0.1:8080"`               | not reported: the loopback exception                                                       |
| negative | `"http://[::1]:8080/"`                  | not reported: the loopback exception                                                       |
| negative | `"http://localhost"`                    | not reported: the exception matches the host followed by `:`, `/` or the closing quote     |
| negative | `"ftp://localhost/x"`                   | not reported: the exception covers both schemes                                            |
| negative | `` `http://api.example.com/${p}` ``     | not reported: a template is not a string literal                                           |
| negative | `"ws://api.example.com/socket"`         | not reported: the scheme list is `http` and `ftp`                                          |
| positive | `"http://127.0.0.2:8080"`               | reported: the exception is exactly `127.0.0.1`, so a neighbouring loopback address reports |
| positive | `"http://0.0.0.0:8080"`                 | reported: `0.0.0.0` is not in the exception                                                |

TypeScript reports the same shapes: the rule reads syntax only, and `fixtures/no-insecure-url-literal.ts` pins an `http` literal and an `https` one.

The loopback exception is an enumerated host list, not a lookahead: GritQL's regex has no look-around, so the rule negates a full-match pattern whose host is `localhost`, `127.0.0.1` or `[::1]`, optionally preceded by userinfo and followed by `:`, `/` or the closing quote. Any other loopback address reports, which is the price of the engine's regex subset.

## What it does not catch

Each silence a fixture can pin has a line in the safe, boundary or claims fixture, so a change in the rule shows up as a failing assert rather than a stale sentence. The rest are named because no fixture can express them.

- A URL assembled from a base and a path, or read from configuration. The rule reads literal text only.
- A template literal, even without a substitution: `JsStringLiteralExpression` does not cover it. The safe fixture pins the form with a substitution and the claims fixture the one without.
- Other schemes such as `ws://`, pinned in the safe fixture, and `file://` or `gopher://`.
- A URL written without a scheme, such as `//api.example.com/v1` or `api.example.com`.
- A string in another file or a value from a wrapper. GritQL has no dataflow.
- A commented-out URL or one inside a longer string: only a literal that starts with the scheme reports.
- A bare string statement at the top of a file, `"http://api.example.com/v1";`: Biome parses it as a
  directive, not as a `JsStringLiteralExpression`, so it stays silent. Assign it or pass it to a call
  and it reports.

The loopback exception is not a silence, so it is not a bullet here: `127.0.0.2`, `0.0.0.0`,
`LOCALHOST` in capitals and `localhost.evil.com` all report. The boundary fixture pins the first two
and the loopback fixture pins all four next to the six shapes the exception does cover, which is the
cost of an enumerated host list in place of the lookahead GritQL's regex does not have.

## How to fix

Use `https://`. For local development keep the loopback exception instead of disabling the rule.

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. The per-rule name (`lint/plugin/noInsecureUrlLiteral`) is accepted but has no effect on Biome 2.6.10 and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: the internal host is reachable only from the private network
const endpoint = "http://internal.corp/token";
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
