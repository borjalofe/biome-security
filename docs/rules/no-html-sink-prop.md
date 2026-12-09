# noHtmlSinkProp

- Severity: `warn`
- Config key: `biome-security/noHtmlSinkProp`
- Language: JavaScript and TypeScript, no type information, no dataflow, no cross-file resolution

Reports a simple assignment to the `innerHTML` or `outerHTML` property when the assigned value is
neither a string literal nor a template literal without a substitution. Compound assignment such as
`el.innerHTML += payload` is silent. The rule reports the sink, not the flow, so it fires on a
qualifying value regardless of where that value came from.

## Cases

| Case     | Code                                         | Expected                             |
| -------- | -------------------------------------------- | ------------------------------------ |
| positive | `el.innerHTML = userInput`                   | reported                             |
| positive | `el.outerHTML = markup`                      | reported                             |
| positive | `el.innerHTML = payload + "</div>"`          | reported                             |
| positive | `` el.innerHTML = `x${payload}` ``           | reported                             |
| positive | `el.innerHTML = DOMPurify.sanitize(payload)` | reported (documented false positive) |
| positive | `el['innerHTML'] = payload`                  | reported                             |
| negative | `el.innerHTML = ""`                          | not reported                         |
| negative | `el.innerHTML = '<p>static</p>'`             | not reported                         |
| negative | `` el.innerHTML = `static` ``                | not reported                         |
| negative | `el.textContent = payload`                   | not reported                         |

The sanitizer row is a deliberate false positive: the rule has no dataflow, so it cannot tell a
sanitized value from a raw one. Read the report, then suppress it on that line.

## What it does not catch

- Compound assignment. `el.innerHTML += payload` and `el.outerHTML += markup` are silent, because the
  rule matches a simple assignment only.
- Aliasing the property or method into a variable before use. `const k = "innerHTML"; el[k] = x` is
  silent; only the computed key written inline, `el["innerHTML"] = x`, is compared.
- Values that arrive through a wrapper, a class field or another file. GritQL has no dataflow, so a
  builder that returns a string is not followed back to its source.
- Sanitized values. The sink reports whether or not a sanitizer runs in the same expression, which
  is why `DOMPurify.sanitize(payload)` is a report and not a pass.
- String and template literals without a substitution. `el.innerHTML = ""`, `el.innerHTML =
  '<p>static</p>'` and `` el.innerHTML = `static` `` are silent, and a template literal reports as
  soon as it contains one substitution. The exclusion covers those two literal shapes only, so a
  non-string literal reports: `el.innerHTML = 42` and `el.innerHTML = null` are findings.

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. Measured on Biome 2.6.10, the
per-rule name (`lint/plugin/noHtmlSinkProp`) is accepted but has no effect, and Biome warns about
it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: reviewed, this value is trusted here
el.innerHTML = trustedMarkup;
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that
line. Keep the reason specific so the review sees why.
