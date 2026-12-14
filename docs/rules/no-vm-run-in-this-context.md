# noVmRunInThisContext

`vm` compiles a string and runs it as code. `runInThisContext` shares this process's global object, `runInNewContext` builds a context that is not a security boundary, and `new vm.Script(...)` defers the same problem to a `.runInContext` call. A string that reaches any of them is code execution. The rule reports the sinks whose source the code does not spell out.

## Severity and config key

Severity `warn`, the default for every rule in this package: visible in a normal `biome lint` run and blocking only under `--error-on-warnings`, which `biome ci` needs as well: on Biome 2.6.10 a plain `biome ci` exits 0 while it only warns. The config key is `biome-security/noVmRunInThisContext`.

## Cases

Each row has a fixture line, so the harness asserts it.

| Case     | Code                                           | Result                                                              |
| -------- | ---------------------------------------------- | ------------------------------------------------------------------- |
| positive | `vm.runInThisContext(payload)`                 | reported: the source is a variable                                  |
| positive | `vm.runInNewContext(code, sandbox)`            | reported: a second argument does not make the source literal        |
| positive | `new vm.Script(payload)`                       | reported: the compiled script holds the same string                 |
| positive | `vm.runInContext(source, context)`             | reported: the third method of the family                            |
| positive | ``vm.runInThisContext(`a${b}`)``               | reported: a template with a substitution                            |
| positive | `vm.runInThisContext("a" + b)`                 | reported: a literal concatenated with something                     |
| positive | `vm.runInThisContext(getCode())`               | reported: a call source                                             |
| positive | `new vm.Script(payload, { filename: "x.js" })` | reported: the options object changes nothing about the source       |
| negative | `vm.runInThisContext("1 + 1")`                 | not reported: a quoted literal                                      |
| negative | `vm.runInThisContext("1 + 1") /* static */`    | not reported: a trailing comment is not part of the call            |
| negative | `vm.runInNewContext("2 + 2", sandbox)`         | not reported: a literal with a context                              |
| negative | `vm.runInContext('fixed', context)`            | not reported: either quote style                                    |
| negative | `new vm.Script("1 + 1")`                       | not reported: a literal source                                      |
| negative | `vm.runInThisContext()`                        | not reported: no source at all                                      |
| negative | ``vm.runInThisContext(`/fixed`)``              | not reported: a template with no substitution                       |
| negative | `myvm.runInThisContext(payload)`               | not reported: the receiver must be `vm`                             |
| negative | `ns.vm.runInThisContext(payload)`              | not reported: one receiver segment only                             |
| negative | `runInThisContext(payload)`                    | not reported: the callee needs the `vm` receiver                    |
| negative | `new Script(payload)`                          | not reported: the callee must be `vm.Script`                        |
| negative | `vm.Script(payload)`                           | not reported: without `new` this is not the compiled form           |
| positive | `vm.runInThisContext(`                         | reported once: a multiline call reports on the line the call starts |
| positive | `foo(vm.runInThisContext(payload))`            | reported once: the outer call is not the sink                       |
| positive | ``vm.runInThisContext(String.raw`a${b}`)``     | reported: a raw template argument is not a literal                  |
| negative | `vm.runInThisContext (payload)`                | not reported: the paren must follow the name with no space          |
| negative | `vm.runInThisContext(-offset)`                 | not reported: a unary first argument is outside the tested shapes   |
| negative | `vm?.runInThisContext(payload)`                | not reported: optional chaining changes the receiver text           |
| negative | `vm["Script"](payload)`                        | not reported: a computed member, see What it does not catch         |
| negative | `const s = "vm.runInThisContext(payload);"`    | not reported: a string literal                                      |
| negative | `// vm.runInThisContext(payload);`             | not reported: a comment                                             |

Both branches match the call text as a whole: the first argument counts as non-literal when it starts with an identifier, a bracket, a brace or a paren, when it is a template holding a substitution, or when it is a string literal concatenated with something. Everything else is literal, which is why the trailing comment on a literal call changes nothing.

## What it does not catch

The silences a fixture can pin have a line in the safe fixture, so a change in the rule shows up as a failing assert rather than a stale sentence. The rest are named because no fixture can express them.

- A receiver that is not the literal `vm`: `myvm.runInThisContext(payload)`, `ns.vm.runInThisContext(payload)`, a `require("node:vm")` alias, or a re-exported helper. The callee is anchored the same way as every rule in this package.
- A bare callee: `runInThisContext(payload)` after a destructuring, because nothing in the call says where the function came from.
- `vm.Script` without `new`, and a computed member such as `vm["Script"](payload)`. The boundary fixture pins the computed member, the space before the paren (`vm.runInThisContext (payload)`), a unary first argument and optional chaining, so a change in those silences fails a test.
- An alias taken before use: `const run = vm.runInThisContext; run(payload)` stays silent, because the callee is a variable with no receiver.
- A value that arrives through a wrapper, a class field or another file. GritQL has no dataflow.
- A source that was validated first. The rule reports the sink, not the flow, so a string a checker approved still reports.
- Whether the string is really attacker-controlled. The rule reports any non-literal source, so a constant pulled from configuration reports too.

The call branch matches the whole call node, so a call whose result is used again reports twice: `vm.runInThisContext(payload).x()` gives one diagnostic on the inner call and one on the outer. No fixture pins it because the harness asserts one diagnostic per line, and the docs carry it here instead.

## How to fix

Do not run strings as code. If a sandbox is genuinely required, use an isolated process with no host bindings and a timeout:

```js
const { spawn } = require("node:child_process");

const child = spawn(process.execPath, ["--disallow-code-generation-from-strings", workerPath], {
  timeout: 2_000,
  stdio: ["pipe", "pipe", "pipe"],
});
```

A separate process with its own memory and a deadline is a boundary. `vm` is not: one `runInThisContext` call reaches the host's globals, and `runInNewContext` has been escaped repeatedly.

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. The per-rule name (`lint/plugin/noVmRunInThisContext`) is accepted but has no effect on Biome 2.6.10 and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: the source is a constant compiled once at startup
const script = new vm.Script(compiledSource);
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
