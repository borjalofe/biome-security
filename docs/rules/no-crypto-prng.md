# noCryptoPrng

- Severity: `warn`
- Config key: `biome-security/noCryptoPrng`
- Language: JavaScript and TypeScript, no type information, no dataflow, no cross-file resolution

Reports a call to `pseudoRandomBytes` or `prng`, the deprecated crypto generators. Node keeps `crypto.pseudoRandomBytes` as a deprecated alias of `crypto.randomBytes` and `crypto.prng` as its older spelling. Both names suggest a weaker generator than the one that runs, both are unsupported, and `eslint-plugin-security` reports them with `detect-pseudoRandomBytes`. The rule reports the call, not the flow, so it fires on a call to either name regardless of where the receiver came from.

## Cases

| Case     | Code                                                                          | Expected     |
| -------- | ----------------------------------------------------------------------------- | ------------ |
| positive | `crypto.pseudoRandomBytes(16)`                                                | reported     |
| positive | `const { pseudoRandomBytes } = require("node:crypto"); pseudoRandomBytes(16)` | reported     |
| positive | `pseudoRandomBytes(16)`                                                       | reported     |
| positive | `crypto.prng(16)`                                                             | reported     |
| negative | `crypto.randomBytes(16)`                                                      | not reported |
| negative | `crypto.randomUUID()`                                                         | not reported |
| negative | `crypto.webcrypto.getRandomValues(buf)`                                       | not reported |

## Which receiver is caught

The rule matches the name, so it reaches every receiver the issue names, and one more:

- the `crypto` module: `crypto.pseudoRandomBytes(16)`, `crypto.prng(16)`;
- a call made on the `require` expression itself: `require("node:crypto").pseudoRandomBytes(16)`;
- a destructured binding: `const { pseudoRandomBytes } = require("node:crypto"); pseudoRandomBytes(16)`;
- an alias of the module: `const other = require("node:crypto"); other.pseudoRandomBytes(16)`;
- a bare call: `pseudoRandomBytes(16)`, `prng(16)`.

An explicit `crypto.` arm would miss the alias and the `require` object, so the receiver stays unconstrained. The cost is the row below, and it is a fixture line rather than prose.

## What it does not catch

- A generator chosen on a foreign object. `someLib.prng(16)` is reported, because the rule cannot tell `someLib` from `crypto`. That is a false positive on a library that exposes its own generator, and it is the price of catching the aliased module. The positive fixture pins `someLib.prng(16)` so the trade is visible in the tests.
- The constructor form: `new crypto.pseudoRandomBytes(16)` is a `JsNewExpression`, not a call, and stays silent. The safe fixture pins it.
- A computed key: `crypto["pseudoRandomBytes"](16)` stays silent, and the safe fixture pins it too.
- Reading the method without calling it: `const generate = crypto.pseudoRandomBytes` is silent until something calls it.
- A generator reached through a wrapper, a class field or another file. GritQL has no dataflow, so a helper that returns the function is not followed back to its source.

## Fixing a report

Name the guarantee the caller gets:

```js
crypto.randomBytes(16);
crypto.randomUUID();
crypto.getRandomValues(new Uint8Array(16));
```

`pseudoRandomBytes` is a deprecated alias of `randomBytes`, so the replacement keeps the call site working. The point of the rule is to stop carrying a name that says "pseudo-random" and an API Node no longer supports.

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. Measured on Biome 2.6.10, the per-rule name (`lint/plugin/noCryptoPrng`) is accepted but has no effect, and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: legacy module kept for a compatibility shim, tracked separately
crypto.pseudoRandomBytes(16);
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
