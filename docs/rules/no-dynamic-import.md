# noDynamicImport

- Severity: `warn`
- Config key: `biome-security/noDynamicImport`
- Language: JavaScript and TypeScript, no type information, no dataflow, no cross-file resolution

Reports an `import()` call whose specifier is not a static string. A computed specifier loads a
module chosen at runtime, so a request parameter becomes a module path. The rule reports the call,
not the flow, so it fires on a qualifying specifier regardless of where that value came from.

## Cases

| Case     | Code                            | Expected                                           |
| -------- | ------------------------------- | -------------------------------------------------- |
| positive | `import(payload)`               | reported                                           |
| positive | ``import(`./mods/${name}.js`)`` | reported                                           |
| positive | `import("./a.js" + variant)`    | reported                                           |
| negative | `import("./static.js")`         | not reported                                       |
| negative | ``import(`./static.js`)``       | not reported                                       |
| negative | `require("./static.js")`        | not reported, `nursery/noDynamicRequire` covers it |

## Measured behaviour on Biome 2.6.10

An `import()` call is a `JsImportCallExpression`, not a `JsCallExpression`: a probe with five
`import()` calls matched zero under `JsCallExpression` and five under `JsImportCallExpression`. The
argument list is reached with `arguments=JsCallArguments(args=[$spec, ...])`, which binds the first
argument and keeps matching when import options follow. The stricter `args=[$spec]` compiles but
silently skips every `import(specifier, options)` call.

Reported: `import(payload)`, ``import(`./mods/${name}.js`)``, `import("./a.js" + payload)`,
`import(getName())`, `import(42)` and `import(payload, { with: { type: "json" } })`.
Silent: `import("./static.js")`, ``import(`./static.js`)``, `import("./static.js", { with: ... })`,
`require("./static.js")` and `require(payload)`.

Static means a string literal or a template literal with no substitution. Everything else reports,
including a non-string literal such as `42`.

## What it does not catch

- `require()` calls. Biome 2.6.10 reports them with `nursery/noDynamicRequire`, and this rule stays
  silent on both the static and the computed form so the pair does not double-report.
- A specifier that arrives through a wrapper, a class field or another file. GritQL has no dataflow,
  so a helper that returns a string is not followed back to its source.
- Sanitized or allow-listed specifiers. The rule reports the call whether or not a check runs in the
  same expression, which is why `import(resolveAllowed(payload))` is a report and not a pass.
- String and template literals without a substitution, and any `import()` argument list whose first
  argument is one of those two shapes.

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. Measured on Biome 2.6.10, the
per-rule name (`lint/plugin/noDynamicImport`) is accepted but has no effect, and Biome warns about
it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: reviewed, these module names are an allow-list
import(moduleName);
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that
line. Keep the reason specific so the review sees why.
