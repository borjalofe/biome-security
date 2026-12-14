# noDocumentDomain

`document.domain` relaxes the same-origin policy for the whole page: once two documents on the same site both set it to a shared parent, each can reach the other's DOM. Browsers mark the setter deprecated and the value is the first half of the same relaxation. The rule reports any assignment that names `document.domain` and any bare read of it.

## Severity and config key

Severity `warn`, the default for every rule in this package: visible in a normal `biome lint` run and blocking only under `--error-on-warnings`, which `biome ci` needs as well: on Biome 2.6.10 a plain `biome ci` exits 0 while it only warns. The config key is `biome-security/noDocumentDomain`.

## Cases

Each row has a fixture line, so the harness asserts it.

| Case     | Code                                | Result                                                                                                  |
| -------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------- |
| positive | `document.domain = "example.com"`   | reported: an assignment that names `document.domain`                                                    |
| positive | `document.domain = document.domain` | reported once: the member on the right sits inside the assignment, so it is not a second diagnostic     |
| positive | `const d = document.domain`         | reported: a bare read                                                                                   |
| positive | `document.domain += ".shared"`      | reported: a compound assignment is the same write                                                       |
| positive | `obj.document.domain = 1`           | reported: the branch tests the assignment text, so a receiver in front of `document.domain` reports too |
| positive | `foo(document.domain)`              | reported: a read handed to a call                                                                       |
| positive | ``x = `document.domain` ``          | reported: a template literal is not excluded the way a quoted string is                                 |
| positive | ``const t = `${document.domain}` `` | reported: the same template shape sits inside a substitution                                            |
| negative | `document.cookie = "token=1"`       | not reported: another property                                                                          |
| negative | `location.hostname = "example.com"` | not reported: another object                                                                            |
| negative | `mydocument.domain = 1`             | not reported: the name is not the token `document`                                                      |
| negative | `x = "document.domain"`             | not reported: a string literal                                                                          |
| negative | `self.document.domain`              | not reported: the read branch needs the bare member, and this is not an assignment                      |
| negative | `other.domain = "example.com"`      | not reported: a different property                                                                      |
| negative | `window.document.domain`            | not reported: the read branch needs the member text to be exactly `document.domain`                     |
| negative | `const { domain } = document`       | not reported: a destructured read                                                                       |
| negative | `const dd = document["domain"]`     | not reported: a computed member                                                                         |
| negative | `x = prefix + "document.domain"`    | not reported: the token sits after a quote                                                              |

The two branches exist so a line reports once: an assignment reports on the assignment node, and a member expression reports on itself only when it is not inside an assignment. Every other expression context — a call argument, a condition, a return value, a template substitution, an arrow body — reaches the member branch.

TypeScript reports the same shapes: the rule reads syntax only, and `fixtures/no-document-domain.ts` pins an assignment and a bare read.

## What it does not catch

The silences a fixture can pin have a line in the safe fixture, so a change in the rule shows up as a failing assert rather than a stale sentence. The rest are named because no fixture can express them.

- A read through a second receiver segment: `self.document.domain` and `window.document.domain` are reads of the same property, and the member branch requires the member text to be exactly `document.domain`. Both report again once they are assigned to.
- A read inside an assignment: `x = document.domain` is reported by the assignment branch, because the assignment text names `document.domain`. A longer expression in the same position, such as `x = document.domain + ".x"`, reports the same way.
- A destructured read: `const { domain } = document` and `const d = document["domain"]` are neither the member text nor an assignment, so both stay silent.
- A value that arrives through a wrapper, a class field or another file. GritQL has no dataflow.
- Whether the page actually shares a parent domain with another origin. The rule reports the property, not the configuration.
- A string that happens to read `document.domain` while being part of an assignment: the assignment branch matches the text, so `x = "document.domain"` and `x = prefix + "document.domain"` stay silent because the character before the token is a quote and the branch excludes it. A template literal is not excluded that way, so `` x = `document.domain` `` and `` const t = `${document.domain}` `` both report.

## How to fix

Use `postMessage` with an explicit target origin, or serve both pages from one origin:

```js
child.postMessage(payload, "https://app.example");
```

If a shared parent domain is unavoidable, keep the relaxation in one place, set it before any script reads it, and add a suppression with the reason that names the origin that needs it.

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. The per-rule name (`lint/plugin/noDocumentDomain`) is accepted but has no effect on Biome 2.6.10 and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: the shared parent domain is required by the checkout iframe
document.domain = "example.com";
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
