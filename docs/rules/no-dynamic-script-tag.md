# noDynamicScriptTag

A script element whose `src` the code does not spell out loads and runs whatever the URL serves. That code runs outside the bundles a CSP was written for, and a `createElement("script")` in the same file is the usual way it gets there. The rule reports a non-literal source assigned to a receiver that names `script`, and a non-literal `.src` assignment in a file that creates a script element.

## Severity and config key

Severity `warn`, the default for every rule in this package: visible in a normal `biome lint` run and blocking only under `--error-on-warnings`, which `biome ci` needs as well: on Biome 2.6.10 a plain `biome ci` exits 0 while it only warns. The config key is `biome-security/noDynamicScriptTag`.

## Cases

Each row has a fixture line, so the harness asserts it.

| Case     | Code                                   | Result                                                                                         |
| -------- | -------------------------------------- | ---------------------------------------------------------------------------------------------- |
| positive | `s.src = payload`                      | reported: the file creates a script element and the source is a variable                       |
| positive | `script.src = payload`                 | reported: the receiver name contains `script`                                                  |
| positive | `scriptEl.src = url`                   | reported: the name carries `script` and the source is a variable                               |
| positive | `img.src = payload`                    | reported: the pairing is by module text, so a receiver that says nothing reports as well       |
| positive | `script.src = "https://cdn/" + name`   | reported: a literal concatenated with something                                                |
| positive | `script.src = getUrl()`                | reported: a call source                                                                        |
| positive | ``s.src = `https://cdn/${name}.js` ``  | reported: a template with a substitution                                                       |
| negative | ``el.src = `https://cdn/${name}.js` `` | not reported: the name says nothing and the file creates no script element                     |
| negative | `s.src = "/static/app.js"`             | not reported: a quoted literal                                                                 |
| negative | `img.src = payload`                    | not reported: no script element in this file, so the same line stays silent here               |
| negative | `script.src = "/static/app.js"`        | not reported: a script name with a literal source                                              |
| negative | `scriptEl.src = "/static/app.js"`      | not reported: a literal on a script-named receiver                                             |
| negative | ``script.src = `https://cdn/app.js` `` | not reported: a template with no substitution                                                  |
| negative | `document.body.src = payload`          | not reported: one receiver segment only                                                        |
| negative | `t.src = "/static/app.js"`             | not reported: the created element is paired with a literal source                              |
| positive | `unrelated.src = payload`              | reported: pairing is by module text, so a script element created in another function pairs too |
| negative | `window.frames[0].src = payload`       | not reported: a chain is more than one receiver segment                                        |
| negative | `script["src"] = payload`              | not reported: a computed member is not the dot property the branch reads                       |
| negative | `script.src += query`                  | not reported: a compound assignment is not the plain assignment the branches match             |

The value counts as non-literal when it starts with an identifier, a bracket, a brace or a paren, when it is a template holding a substitution, or when it is a string literal concatenated with something. Everything else is literal.

The two branches are mutually exclusive per node: the second branch skips any receiver whose name contains `script`, which is what the `s.src = payload` row and the `script.src = payload` row pin together. A line that holds two separate assignments still gets one diagnostic each, because each assignment is its own finding; no fixture pins that, since the harness asserts one diagnostic per line.
The rule reads syntax only, so a `.ts` file reports the same shapes; `fixtures/no-dynamic-script-tag.ts` pins that with a created element and both receivers.

## What it does not catch

The silences a fixture can pin have a line in the safe fixtures, so a change in the rule shows up as a failing assert rather than a stale sentence. The rest are named because no fixture can express them.

- A receiver name that says nothing about a script element, when the file does not create the element itself: ``el.src = `https://cdn/${name}.js` `` stays silent. The rule does not guess from the value, and `img.src = payload` has to stay silent too.
- A receiver chain: `document.body.src = payload`, `window.frames[0].src = payload`, and a computed member such as `script["src"] = payload`. The receiver is one identifier.
- The pairing runs over the module text, not over the statement list or the variable. Biome 2.6.10's GritQL engine has no working descendant search (`contains` compiles and never matches), so the second branch matches the enclosing module for `document.createElement("script")` and reports any non-literal `.src` assignment in it, whatever the receiver is called. `img.src = payload` in the positive fixture is that over-match, pinned on purpose. It also means a module that creates a script element reports a non-literal `src` set on an unrelated element in another function.
- A helper that hides the element: `const t = makeScript(); t.src = payload` reports only when the file also spells out `document.createElement("script")`.
- A source that arrives through a wrapper, a class field or another file. GritQL has no dataflow.
- A source that was validated first. The rule reports the sink, not the flow, so a URL a checker approved still reports.
- Whether the URL is really attacker-controlled. The rule reports any non-literal source, so a constant pulled from configuration reports too.
- A compound assignment: `script.src += query` is not `=`, and the branch anchor looks for `=`.

## How to fix

Load code from a fixed allowlist of URLs, or ship it in the bundle. When a third-party script genuinely has to load, load it by a literal URL and keep a nonce-based CSP over what remains:

```js
const allowed = new Set(["https://cdn.example/app.js"]);
if (allowed.has(url)) {
  const el = document.createElement("script");
  el.src = url;
  document.head.append(el);
}
```

The rule still reports the assignment above, because the source is not a literal. Resolve the URL to a literal at build time, or add the allowlist check next to a suppression with the reason that names it.

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. The per-rule name (`lint/plugin/noDynamicScriptTag`) is accepted but has no effect on Biome 2.6.10 and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: the URL comes from the allowlist checked above
el.src = url;
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
