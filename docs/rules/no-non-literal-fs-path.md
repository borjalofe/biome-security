# noNonLiteralFsPath

An `fs` call whose path argument is assembled at runtime is path traversal: whoever supplies the value picks the file the process reads, writes or deletes. The rule reports `readFile`, `readFileSync`, `createReadStream`, `writeFile`, `unlink`, `rm` and `readdir` when the path argument is not a literal, either on an `fs` receiver or through a bare name in a file that requires or imports `fs`.

## Severity and config key

Severity `warn`, the default for every rule in this package: visible in a normal `biome lint` run, blocking only under `--error-on-warnings`, which `biome ci` needs as well: on Biome 2.6.10 a plain `biome ci` exits 0 while it only warns. The config key is `biome-security/noNonLiteralFsPath`.

## Cases

Each row has a fixture line, so the harness asserts it.

| Case     | Code                                                                   | Result                                                                                       |
| -------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| positive | `fs.readFile(req.query.file, cb)`                                      | reported: the path is a member expression                                                    |
| positive | ``fs.writeFile(`./out/${name}`, data, cb)``                            | reported: a template with a substitution is not a literal                                    |
| positive | `fs.unlink(payload, cb)`                                               | reported: the path is a variable                                                             |
| positive | `fs.readFileSync(target)`                                              | reported: the list covers the synchronous names too                                          |
| positive | `fs.createReadStream(input)`                                           | reported                                                                                     |
| positive | `fs.rm(dirName, cb)`                                                   | reported                                                                                     |
| positive | `fs.readdir(base + "/x", cb)`                                          | reported: a literal concatenated with something is not a literal                             |
| positive | `fs.readFile(sanitize(payload), cb)`                                   | reported: the rule reports the sink, not the flow                                            |
| positive | `readFile(payload, cb)` in a module that requires `fs`                 | reported: the bare name is bound to the fs module                                            |
| positive | `fs.readFile(payload, cb).then(x)`                                     | reported once: the chain guard keeps the outer call out                                      |
| positive | `foo(fs.readFile(payload, cb))`                                        | reported once: the inner call is the sink                                                    |
| negative | `fs.readFile("./package.json", cb)`                                    | not reported: a quoted literal                                                               |
| negative | `fs.readFile(path.join(__dirname, "a.txt"), cb)`                       | not reported: a `path` helper call is the resolved shape the fix asks for                    |
| negative | `fs.writeFile("./out.txt", payload, cb)`                               | not reported: the first argument is literal, a later one does not count                      |
| negative | `fs.open(payload, cb)`                                                 | not reported: outside the seven listed methods                                               |
| negative | `fs.copyFile(payload, "./dst", cb)`                                    | not reported: outside the seven listed methods                                               |
| negative | `readFile(payload, cb)` in a module without `fs`                       | not reported: nothing binds the bare name to the module                                      |
| negative | `rf(payload, cb)` after `const { readFile: rf } = require("fs")`       | not reported: a renamed destructuring keeps the bare name unknown                            |
| negative | `fs.readFile(path.join(base, payload), cb)`                            | not reported: the `path` guard trusts the receiver, so a helper fed with input is silent too |
| negative | `fs.readFile(getPath(x).trim(), cb)`                                   | not reported: the chain guard excludes a chain inside the argument                           |
| negative | `nodeFs.readFile(payload, cb)`                                         | not reported: the receiver is not the bare `fs` name                                         |
| negative | `require("fs").readFile(payload, cb)`                                  | not reported: same receiver boundary                                                         |
| negative | `const read = fs.readFile; read(payload, cb)`                          | not reported: the method was aliased into a variable                                         |
| negative | `this.fs.readFile(payload, cb)`                                        | not reported: a class field receiver                                                         |
| negative | ``fs.readFile(`./data.txt`, cb)``                                      | not reported: a template with no substitution is a literal                                   |
| negative | `readFile(payload, cb)` after `import { readFile } from "fs/promises"` | not reported: `fs/promises` is not in the module test                                        |

The path counts as non-literal when it starts with an identifier, a bracket, a brace or a paren, when it is a template holding a substitution, or when it is a string literal concatenated with something. A quoted literal, a template with no substitution and a `path` helper call stay silent.

Two guards shape the reports:

- Both branches skip a call whose text holds `).`, so `fs.readFile(p, cb).then(...)` reports once instead of twice. The cost is the same as in `noDynamicRegexp`: a chain inside an argument, `fs.readFile(getPath(x).trim(), cb)`, stays silent.
- Both branches skip a first argument that starts with `<path helper>(`, meaning any call on a `path` receiver, so `path.join(__dirname, "a.txt")` stays silent. That guard trusts the receiver name: `path.join(base, payload)` is silent as well, because the rule cannot see what reaches the helper.

## What it does not catch

Each silence a fixture can pin has a line in the safe, alias or bypass fixture, so a change in the rule shows up as a failing assert rather than a stale sentence. One is left out because no fixture can express it: a line holding two separate fs calls gets one diagnostic per call, and the harness asserts one diagnostic per line.

- A `path` helper fed with input: `fs.readFile(path.join(base, name), cb)` stays silent, since the guard trusts the `path` receiver.
- A chain inside the argument: `fs.readFile(getPath(x).trim(), cb)` stays silent, because the guard that stops the double report also excludes that text.
- A line holding two separate fs calls gets one diagnostic each, so `fs.readFile(p, cb) && fs.unlink(q, cb)` reports twice. No fixture pins that, since the harness asserts one diagnostic per line.
- A receiver that is not the bare `fs` name: `nodeFs.readFile(payload, cb)` and `require("fs").readFile(payload, cb)` stay silent. The bare branch needs the plain method name, so a renamed module or a renamed destructure is silent as well.
- The promise form of the module: `fs/promises` is not in the module test, so `readFile` from `"fs/promises"` stays silent.
- Values that arrive through a wrapper, a class field or another file. GritQL has no dataflow.

## How to fix

Resolve against a fixed base and assert the result still starts with that base before touching the filesystem:

```js
const target = path.resolve(baseDir, userInput);
if (!target.startsWith(baseDir + path.sep)) {
  throw new Error("path escapes the base directory");
}
const content = fs.readFile(target, "utf8");
```

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. The per-rule name (`lint/plugin/noNonLiteralFsPath`) is accepted but has no effect on Biome 2.6.10 and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: the target was resolved and checked against the base directory above
const content = readFile(target, "utf8");
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
