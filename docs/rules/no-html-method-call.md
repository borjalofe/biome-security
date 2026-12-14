# noHtmlMethodCall

jQuery's `.html()`, `.append()` and `.prepend()` parse their argument as markup, with the same consequence as an `innerHTML` write: a string assembled at runtime can carry script chosen by whoever supplies the value. The rule reports those three methods when the first argument is not a literal and the receiver is a `$()` chain or a name that starts with `$`.

## Severity and config key

Severity `warn`, the default for every rule in this package: visible in a normal `biome lint` run, blocking only under `--error-on-warnings`, which `biome ci` needs as well: on Biome 2.6.10 a plain `biome ci` exits 0 while it only warns. The config key is `biome-security/noHtmlMethodCall`.

## Cases

Each row has a fixture line, so the harness asserts it.

| Case     | Code                                    | Result                                                                          |
| -------- | --------------------------------------- | ------------------------------------------------------------------------------- |
| positive | `$(el).html(payload)`                   | reported: a `$()` receiver with a variable argument                             |
| positive | `$el.append(payload)`                   | reported: a name that starts with `$`                                           |
| positive | ``$(el).prepend(`<b>${payload}</b>`)``  | reported: a template with a substitution is not a literal                       |
| positive | `$(el).html(get(x))`                    | reported: the rule reports the sink, not the flow                               |
| positive | `$(el).html(payload).text()`            | reported once: the inner call is the sink and the guard keeps the outer one out |
| positive | `$el.html(payload).text()`              | reported once: the same chain through a `$` name                                |
| positive | `$(el).find(".a").html(payload)`        | reported: the receiver may hold any number of intermediate jQuery calls         |
| positive | `$("#a").prepend(payload)`              | reported: a string selector reaches the same chain                              |
| positive | `$(el).html("<b>" + "</b>")`            | reported: a literal concatenated with something is not a literal                |
| positive | `$(el).append(payload, other)`          | reported: the first argument is the markup                                      |
| positive | ``$(el).append(`x${y}`).addClass("z")`` | reported once: a chained sink                                                   |
| positive | `const t = $(el).html(payload)`         | reported: the call is the sink even where its value lands elsewhere             |
| negative | `$(el).text(payload)`                   | not reported: `.text()` does not parse markup                                   |
| negative | `$(el).html("<b>static</b>")`           | not reported: a quoted literal                                                  |
| negative | ``$el.html(`plain`)``                   | not reported: a template with no substitution is a literal                      |
| negative | `$(el).html()`                          | not reported: the getter form, no argument                                      |
| negative | `wrapper.html(payload)`                 | not reported: the receiver does not start with `$`                              |
| negative | `jQuery(el).html(payload)`              | not reported: the `jQuery` global is outside the receiver set                   |
| negative | `$(el).html(get(x).trim())`             | not reported: the guard cost, a chain inside the argument                       |
| negative | `other.$el.append(payload)`             | not reported: the `$` name must be the whole receiver                           |
| negative | `$el.prepend("")`                       | not reported: an empty literal                                                  |

TypeScript reports the same shapes: the rule reads syntax only, and `fixtures/no-html-method-call.ts` pins a `$()` call and a `$` name.

The receiver text starts with `$(`, or with `$` followed by word characters, and may then hold any number of `.method(args)` segments before the sink, so `$(el).find(".a").html(payload)` reports. A name that does not start with `$` is out of reach: the rule cannot tell a jQuery object from any other value, and the `$` prefix is the only signal a GritQL pattern can read.

Two guards shape the reports:

- A call whose text holds `).` after the method argument is skipped, so `$(el).html(payload).text()` reports once instead of twice. The cost is the same as in `noDynamicRegexp`: a chain inside the argument, `$(el).html(get(x).trim())`, stays silent.
- A receiver must be the whole `$` name, so `other.$el.append(payload)` stays silent.

## What it does not catch

Each silence a fixture can pin has a line in the safe, boundary or claims fixture, so a change in the rule shows up as a failing assert rather than a stale sentence. The rest are named because no fixture can express them: a line with two separate sinks reports twice, and the harness asserts one diagnostic per line.

- A chain held in a variable that no longer mentions `$`: `const el = $(sel); el.html(payload)` stays silent. This is the classic false negative of the `$` prefix heuristic.
- The `jQuery` global and any name that does not start with `$`, pinned in the safe fixture.
- A chain inside the argument, pinned in the boundary fixture as the guard cost.
- A line holding two separate sink calls gets one diagnostic each, so `$(a).html(p).text() && $(b).append(q)` reports twice. No fixture pins that, since the harness asserts one diagnostic per line.
- The other jQuery insertion points: `.after()`, `.before()`, `.wrap()`, `.replaceWith()` and `.insertAfter()`. The rule covers the three methods the issue names.
- Aliasing the property or method into a variable, a value that arrives through a wrapper, a class field or another file, and a sanitized value. GritQL has no dataflow: `$(el).html(sanitize(payload))` reports, because the rule reports the sink.

## How to fix

Use `.text()` for text, or build a node with the DOM API and insert that:

```js
$(el).text(payload);
const node = document.createElement("b");
node.textContent = payload;
$(el).append(node);
```

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. The per-rule name (`lint/plugin/noHtmlMethodCall`) is accepted but has no effect on Biome 2.6.10 and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: the markup was built from a trusted template above
$(el).html(template);
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
