# noOpenRedirect

A redirect target taken from the request lets an attacker use the trusted domain as a springboard: a link on your domain, sent to the victim, lands on someone else's site after one hop through yours. The rule reports the redirect sinks whose target the code does not spell out.

## Severity and config key

Severity `warn`, the default for every rule in this package: visible in a normal `biome lint` run and blocking only under `--error-on-warnings`, which `biome ci` needs as well: on Biome 2.6.10 a plain `biome ci` exits 0 while it only warns. The config key is `biome-security/noOpenRedirect`.

## Cases

Each row has a fixture line, so the harness asserts it.

| Case     | Code                                                 | Result                                                         |
| -------- | ---------------------------------------------------- | -------------------------------------------------------------- |
| positive | `res.redirect(req.query.next)`                       | reported                                                       |
| positive | `res.redirect(payload)`                              | reported                                                       |
| positive | `res.location(req.body.url)`                         | reported                                                       |
| positive | `response.redirect(next)`                            | reported: one receiver segment, like every rule here           |
| positive | ``res.redirect(`/a${next}`)``                        | reported: a template with a substitution                       |
| positive | `res.redirect({ path: "/x" })`                       | reported: an object is not a literal path                      |
| positive | `res.redirect("/" + next)`                           | reported: a literal concatenated with something                |
| positive | `res.redirect(String(next))`                         | reported: a call target                                        |
| positive | `res.writeHead(302, { Location: next })`             | reported: the `Location` member value                          |
| positive | `res.writeHead(302, { location: next })`             | reported: HTTP header names are case-insensitive               |
| positive | `res.writeHead(301, { "Location": req.query.next })` | reported: a quoted key                                         |
| positive | ``res.writeHead(302, { Location: `/a${next}` })``    | reported: a template with a substitution                       |
| positive | `res.writeHead(302, { Location: "/a" + next })`      | reported: a literal concatenated with something                |
| positive | `res.writeHead(302, { Location: getTarget() })`      | reported: a call target                                        |
| positive | `res.redirect(301, req.query.next)`                  | reported: the Express status form                              |
| positive | `res.redirect(["/a"])`                               | reported: a bracket-led target                                 |
| positive | `res.redirect("/a" + "/b")`                          | reported: two literals concatenated, the documented over-match |
| positive | `res.redirect(("/a"))`                               | reported: a paren-led target                                   |
| positive | `res.redirect(list[next])`                           | reported: a bracket-led target                                 |
| negative | `res.redirect("/login")`                             | not reported: a literal path, in either quote style            |
| negative | ``res.redirect(`/fixed`)``                           | not reported: a template with no substitution is a literal     |
| negative | `res.redirect()`                                     | not reported: no argument                                      |
| negative | `ns.res.redirect(next)`                              | not reported: one receiver segment only                        |
| negative | `redirect(next)`                                     | not reported: the callee must have a receiver                  |
| negative | `res.writeHead(302, { location: "/login" })`         | not reported: a literal value                                  |
| negative | `res.writeHead(302, { Location: 'x' })`              | not reported: a literal value, either quote style              |
| negative | ``res.writeHead(302, { Location: `/fixed` })``       | not reported: no substitution                                  |
| negative | `res.writeHead(302)`                                 | not reported: no headers object                                |
| negative | `res.writeHead(302, headers)`                        | not reported: the headers are not an inline literal            |
| negative | `res.writeHead(302, { "X-Frame-Options": "*" })`     | not reported: another header                                   |
| negative | `res.setHeader("Location", next)`                    | not reported: out of scope for this rule                       |
| negative | `res.redirect(301, "/login")`                        | not reported: a literal path after a status code               |
| negative | `res.redirect(301)`                                  | not reported: no target at all                                 |
| negative | ``res.writeHead(302, { Location: `/price$` })``      | not reported: a literal dollar is not a substitution           |

The `redirect` and `location` calls are matched as one regex over the whole call text, so the Express status form `res.redirect(301, target)` is covered too: an optional numeric status code is skipped before the target is read. A `writeHead` template value reports only when it holds a substitution, so a path with a literal dollar sign stays silent.

## What it does not catch

Every silence below has a line in the safe fixture, so a change in the rule shows up as a failing assert rather than a stale sentence.

- A bare `redirect(next)` and a two-segment receiver such as `ns.res.redirect(next)`. The callee is anchored to one `identifier.` receiver, the same boundary as every rule in this package.
- `res.setHeader("Location", target)`. The issue that specified this rule names `res.redirect`, `res.location` and `res.writeHead`, and a `Location` written through `setHeader` stays out of scope.
- A target that arrives through a wrapper, a class field or another file. GritQL has no dataflow.
- A sanitized value. The rule reports the sink, not the flow, so a validator call in the same expression still reports.

Two false positives come from reading the shape instead of the value. Both are deliberate, and both are pinned by a positive fixture line:

- A target that is a call, an object, an array or a parenthesized literal reports, even though `String(next)` may return a fixed path and `{ path: "/x" }` is not a URL at all.
- A concatenation of two literals, such as `res.redirect("/a" + "/b")`, reports because the branch cannot tell it from `res.redirect("/" + next)`.

## How to fix

Accept only a relative path, or resolve the target against an allowlist of hosts and reject anything else:

```js
const target = new URL(next, "https://app.example.com");
if (target.origin !== "https://app.example.com") {
  return res.redirect("/login");
}
res.redirect(target.pathname);
```

A relative-path check comes first in most frameworks: a target that starts with `/` and not with `//` cannot leave the origin. The allowlist form is what you need when the target is absolute on purpose.

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. The per-rule name (`lint/plugin/noOpenRedirect`) is accepted but has no effect on Biome 2.6.10 and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: the target is checked against the allowlist above
res.redirect(next);
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
