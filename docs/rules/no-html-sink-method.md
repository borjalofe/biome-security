# noHtmlSinkMethod

- Severity: `warn`
- Config key: `biome-security/noHtmlSinkMethod`
- Language: JavaScript and TypeScript, no type information, no dataflow, no cross-file resolution

Reports a call to `document.write`, `document.writeln` or `insertAdjacentHTML` when the markup it
parses is not a static string. The rule reports the sink, not the flow, so it fires on a qualifying
value regardless of where that value came from.

## Cases

| Case     | Code                                                  | Expected     |
| -------- | ----------------------------------------------------- | ------------ |
| positive | `document.write(payload)`                             | reported     |
| positive | `document.writeln(payload)`                           | reported     |
| positive | `el.insertAdjacentHTML("beforeend", payload)`         | reported     |
| positive | ``el.insertAdjacentHTML("beforeend", `x${payload}`)`` | reported     |
| negative | `document.write("<p>static</p>")`                     | not reported |
| negative | `el.insertAdjacentHTML("beforeend", "<b>x</b>")`      | not reported |
| negative | `el.insertAdjacentText("beforeend", payload)`         | not reported |

## Measured behaviour on Biome 2.6.10

`document.write` and `document.writeln` take their markup as varargs, so the rule reads the whole
argument list: `document.write(payload)`, `document.write("<p>", payload)` and
`document.write("<p>", payload, "<b>")` report, while `document.write()`, `document.write("")`,
`document.write("<p>", "<b>")` and ``document.write(`static`)`` stay silent. A call is reported
when at least one argument is not a static string.

`insertAdjacentHTML` takes exactly two arguments. The position is unconstrained, because all four
of its accepted strings are legitimate and none of them is parsed as markup: the rule reports on the
second argument only, and a call with one argument or with a third one does not match.

## What it does not catch

- A receiver spelled any way other than `document` or `<object>.insertAdjacentHTML`. Measured
  silent: `window.document.write(payload)`, `const doc = document; doc.write(payload)` and
  `document["write"](payload)`.
- Values that arrive through a wrapper, a class field or another file. GritQL has no dataflow, so a
  builder that returns a string is not followed back to its source.
- Sanitized values. The sink reports whether or not a sanitizer runs in the same expression, which
  is why `document.write(DOMPurify.sanitize(payload))` is a report and not a pass.
- String and template literals without a substitution. `document.write("")`,
  `document.write("<p>static</p>")` and ``document.write(`static`)`` are silent, and a template
  literal reports as soon as it contains one substitution. The exclusion covers those two literal
  shapes only, so a non-string value reports: `document.write(42)` is a finding.

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. Measured on Biome 2.6.10, the
per-rule name (`lint/plugin/noHtmlSinkMethod`) is accepted but has no effect, and Biome warns about
it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: reviewed, this markup is trusted here
document.write(trustedMarkup);
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that
line. Keep the reason specific so the review sees why.
