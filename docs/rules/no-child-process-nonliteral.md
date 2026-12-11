# noChildProcessNonliteral

- Severity: `warn`
- Config key: `biome-security/noChildProcessNonliteral`
- Language: JavaScript and TypeScript, no type information, no dataflow, no cross-file resolution

Reports a `child_process` call whose command or file argument is not a literal. A command assembled from runtime data reaches the shell as a string, so a value from a request becomes a command line. The rule reports the call, not the flow, so it fires on a qualifying argument regardless of where that value came from.

## Cases

| Case     | Code                                   | Expected     |
| -------- | -------------------------------------- | ------------ |
| positive | `exec(payload)`                        | reported     |
| positive | ``execSync(`ls ${dir}`)``              | reported     |
| positive | `spawn(cmd, args)`                     | reported     |
| positive | `cp.execFile(payload, [])`             | reported     |
| negative | `exec("ls -la")`                       | not reported |
| negative | `spawn("node", ["script.js"])`         | not reported |
| negative | `execFile("/usr/bin/git", ["status"])` | not reported |

## Which receiver is caught

The rule matches the call, so it reaches the three shapes the issue names:

- a bare call on a destructured binding: `exec(payload)`, `spawnSync(cmd)`, `fork(mod)`;
- a call on an object: `cp.execFile(payload, [])`, `child_process.spawnSync(cmd)`;
- a call made on the `require` expression itself: `require("node:child_process").exec(payload)`.

`execSync`, `execFile`, `execFileSync`, `spawn`, `spawnSync` and `fork` report on any receiver, bare or as a member call, including a call made on the `require` expression itself. `exec` is the exception: it reports on the `child_process` receiver, on `require("child_process")` and on `require("node:child_process")`, and as a bare call.

## What it does not catch

- An aliased `exec` receiver. `const cp = require("child_process"); cp.exec(payload)` is not reported. `<object>.exec` is also `RegExp.prototype.exec`, so matching every member call named `exec` would report every `pattern.exec(input)` in an ordinary project. The rule keeps the six unambiguous names on any receiver rather than trade the whole preset for that one shape. The safe fixture pins this boundary, so it is executable and not just prose.
- Aliasing the method into a variable before use: `const run = exec; run(payload)`.
- A command that arrives through a wrapper, a class field or another file. GritQL has no dataflow, so a builder that returns a string is not followed back to its source.
- Sanitized or escaped values. The rule reports the call whether or not an escaping helper runs in the same expression, which is why `exec(escapeShellArg(payload))` is a report and not a pass.
- String and template literals without a substitution, and an empty call.

## Fixing a report

Pass the command as a literal and the data as separate arguments, or drop the shell:

```js
execFile("git", ["log", userRef]);
spawn("git", ["log", userRef]);
```

`exec` and `execSync` always go through a shell, so a value concatenated into their command string is a shell injection regardless of quoting.

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. Measured on Biome 2.6.10, the per-rule name (`lint/plugin/noChildProcessNonliteral`) is accepted but has no effect, and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: reviewed, the command is a fixed allow-list entry
exec(commandFromAllowList);
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
