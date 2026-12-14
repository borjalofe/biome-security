# biome-security

Security lint rules for [Biome](https://biomejs.dev), packaged as a plugin and written in GritQL. It covers injection sinks that Biome does not report natively and that the ESLint security plugins do.

## Status

1.0.0 published. Thirteen rules on `main`: the six of 1.0.0, plus `noPostmessageWildcard`, `noUnsafeTlsOption`, `noWeakCrypto`, `noPermissiveCors`, `noOpenRedirect`, `noBufferAllocUnsafe` and `noVmRunInThisContext`, which land in 1.1.0. One pull request per rule, with the fixtures and docs that pin where each rule fires and where it stays silent. The remaining milestones are tracked in the repository milestones.

## Requirements

- Biome 2.6.0 or newer, which is where plugin packages became loadable from `node_modules`.
- Node 22 or newer for the test harness.

## Install

```sh
npm install --save-dev biome-security @biomejs/biome
```

Biome 2.6.0 or newer is the first version that loads a plugin package from `node_modules`. A runnable example per rule, with the message it produces and the exit code, is in [`docs/quickstart.md`](docs/quickstart.md).

## Usage

Enable the whole recommended set in `biome.json`:

```json
{
  "plugins": ["biome-security/presets/recommended"]
}
```

Or pick rules one by one, so the diff of what you adopt stays visible in review:

```json
{
  "plugins": ["biome-security/noHtmlSinkProp"]
}
```

Every rule ships as `warn`: visible in a normal `biome lint` run and non-blocking, so one set of rules serves local and CI. The blocking behaviour comes from the runner:

```sh
npx biome lint --error-on-warnings .
```

A plain `biome ci` exits 0 when it only emits warnings, so a project that gates on `biome ci` needs `--error-on-warnings` as well; only that flag turns a `warn` into a failing check. The reasoning is in `docs/adr/0001-distribution-and-severity.md`.

## Rules

| Rule (config key)                                                       | Severity | Catches                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Does not catch                                                                                                                                                                                                                                                                                                                                                         |
| ----------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`noHtmlSinkProp`](docs/rules/no-html-sink-prop.md)                     | `warn`   | A simple assignment to `innerHTML` or `outerHTML`, including the inline computed key `el['innerHTML']`, where the value is neither a string literal nor a template literal without a substitution. The value may be an identifier, a concatenation, a template substitution, a call, or a non-string literal such as `42`; a sanitizer call still reports.                                                                                                                                                                                | A string or substitution-free template literal, a compound assignment such as `+=`, a key held in a variable, and any value that arrives through a wrapper, a class field or another file.                                                                                                                                                                             |
| [`noHtmlSinkMethod`](docs/rules/no-html-sink-method.md)                 | `warn`   | A call to `document.write`, `document.writeln` or `<object>.insertAdjacentHTML(position, markup)`. `write` and `writeln` take their markup as varargs, so they report when at least one argument is neither a string literal nor a template literal without a substitution; `insertAdjacentHTML` reports on its second, markup argument only and does not constrain the position. The value may be an identifier, a concatenation, a template substitution, a call, or a non-string literal such as `42`; a sanitizer call still reports. | A string or substitution-free template literal, an argument list of literals only, an empty call, `insertAdjacentText`, and any `write` or `writeln` receiver other than `document`, such as `window.document` or an aliased variable.                                                                                                                                 |
| [`noDynamicImport`](docs/rules/no-dynamic-import.md)                    | `warn`   | An `import()` call whose specifier is not a string literal or a substitution-free template literal: an identifier, a concatenation, a template with a substitution, a call, or a non-string literal such as `42`. The first argument is the specifier, so the option form `import(specifier, { with: ... })` reports too, and a sanitizer or allow-list call in the same expression still reports.                                                                                                                                        | A string or substitution-free template literal, `require()` in either form, which `nursery/noDynamicRequire` covers, and any value that arrives through a wrapper, a class field or another file.                                                                                                                                                                      |
| [`noChildProcessNonliteral`](docs/rules/no-child-process-nonliteral.md) | `warn`   | A `child_process` call whose command or file argument is neither a string literal nor a substitution-free template literal: `exec`, `execSync`, `execFile`, `execFileSync`, `spawn`, `spawnSync` and `fork`, called bare on a destructured binding, on an object such as `cp.execFile(payload, [])`, or on `require("node:child_process")` itself. The option form `exec(cmd, { shell: true })` reports too, and an escaping helper in the same expression still reports.                                                                 | A string or substitution-free template literal, an empty call, and an aliased `exec` receiver such as `cp.exec(payload)`: `<object>.exec` is also `RegExp.prototype.exec`, so `exec` alone reports only on the `child_process` receiver, through `require(...)` and bare, while `execSync` reports on any receiver.                                                    |
| [`noCryptoPrng`](docs/rules/no-crypto-prng.md)                          | `warn`   | A call to `pseudoRandomBytes` or `prng`, the deprecated crypto generators: on the `crypto` module, on an alias of it such as `const other = require("node:crypto"); other.pseudoRandomBytes(16)`, on `require("node:crypto")` itself, on a destructured binding, or bare. The receiver is not constrained, so an aliased module still reports, and a foreign `someLib.prng(16)` reports too.                                                                                                                                              | The replacement generators `randomBytes`, `randomUUID` and `getRandomValues`, a member read without a call, a computed key such as `crypto["pseudoRandomBytes"](16)`, and the constructor form.                                                                                                                                                                        |
| [`noObjectInjection`](docs/rules/no-object-injection.md)                | `warn`   | A write through a computed member whose key is not a literal: `obj[userKey] = value`, `obj[userKey] += 1`, `obj[userKey]++`, `++obj[userKey]` and `delete obj[userKey]`, plus a nested target such as `settings[payload].enabled = true`. A string or substitution-free template literal key, a static member such as `obj.key`, and a computed member that is only read stay silent.                                                                                                                                                     | A numeric key such as `store[0]`, a key that arrives through a wrapper, a class field or another file, and a validated key: the rule reports the sink, not the flow. An identifier index such as `arr[i] = value` reports, which is the documented false positive.                                                                                                     |
| [`noPostmessageWildcard`](docs/rules/no-postmessage-wildcard.md)        | `warn`   | A call to `postMessage` whose target origin is the `"*"` string literal, in either quote style, on any receiver: `window`, `parent`, `top`, `self`, `globalThis`, a frame's `contentWindow`, a chain such as `window.top`, and a `MessagePort`. A third transfer or option argument does not hide the finding.                                                                                                                                                                                                                            | A bare `postMessage(payload, "*")`, a computed key such as `window["postMessage"](...)`, an origin held in a variable, a template literal origin, a wildcard in the payload position, and the receiver's own `event.origin` check.                                                                                                                                     |
| [`noUnsafeTlsOption`](docs/rules/no-unsafe-tls-option.md)               | `warn`   | `rejectUnauthorized: false` in any object literal, including the quoted key and an object that carries other members, plus an assignment of `"0"`, `'0'` or `0` to `process.env.NODE_TLS_REJECT_UNAUTHORIZED`.                                                                                                                                                                                                                                                                                                                            | `rejectUnauthorized: true` or any value that is not the boolean literal, such as `(false)`, a ternary, `Boolean(0)` or a variable; `options.rejectUnauthorized = false` on an object built earlier; the switch written through a computed key; and any value that arrives through a config file, a wrapper or another file.                                            |
| [`noWeakCrypto`](docs/rules/no-weak-crypto.md)                          | `warn`   | `createHash`, `createHmac`, `createCipheriv` and `createSign` called with `md5`, `md4`, `sha1`, `des`, `des-ede3`, `rc4` or `rc2`, in either quote style, with a bare callee or a single `identifier.` receiver, in any letter case.                                                                                                                                                                                                                                                                                                      | An algorithm held in a variable or read from configuration; the OpenSSL spelling `"RSA-SHA1"`; weak key sizes and iteration counts; the `des3` spelling of triple DES; a callee reached through a deeper namespace or through a call; and any call whose name is not in the create family.                                                                             |
| [`noPermissiveCors`](docs/rules/no-permissive-cors.md)                  | `warn`   | `cors({ origin: "*" })` and `cors({ origin: true })`, plus `setHeader("Access-Control-Allow-Origin", "*")` in either quote style, in any header case, with one receiver segment.                                                                                                                                                                                                                                                                                                                                                          | A config object passed by variable; an allowlist array or a function origin; a template-literal wildcard; a header value built by an expression; a callee reached through a deeper namespace or through a call; and headers assembled across functions or in framework configuration.                                                                                  |
| [`noOpenRedirect`](docs/rules/no-open-redirect.md)                      | `warn`   | `res.redirect(target)` and `res.location(target)` where the target is not a quoted literal or a substitution-free template: an identifier, an object, a call, a template with a substitution, or a string literal concatenated with something. The Express status form `res.redirect(301, target)` is covered too. `res.writeHead(status, { Location: target })` reports on the member value, with the header name in any case, quoted or bare, and with one receiver segment.                                                            | A bare `redirect(...)` and a two-segment receiver such as `ns.res.redirect(...)`; a `writeHead` template value with no substitution, including one with a literal dollar sign; `res.setHeader("Location", target)`; a target that arrives through a wrapper, a class field or another file; and a sanitized value, because the rule reports the sink and not the flow. |
| [`noBufferAllocUnsafe`](docs/rules/no-buffer-alloc-unsafe.md)           | `warn`   | `Buffer.allocUnsafe(...)`, `Buffer.allocUnsafeSlow(...)` and a bare `allocUnsafe(...)` call, the shape left by `const { allocUnsafe } = Buffer`. The memory is not zeroed, so a read before a full write returns whatever the previous allocation left there.                                                                                                                                                                                                                                                                             | `new Buffer()` (Biome's `nursery/noBufferConstructor` covers it), `Buffer.alloc`, a receiver that is not `Buffer` (`buf.allocUnsafe(...)`, `ns.Buffer.allocUnsafe(...)`), a member read without a call, and whether the buffer is actually written before its first read.                                                                                              |
| [`noVmRunInThisContext`](docs/rules/no-vm-run-in-this-context.md)       | `warn`   | `vm.runInThisContext(...)`, `vm.runInNewContext(...)`, `vm.runInContext(...)` and `new vm.Script(...)` when the source is not a literal. The `vm` module compiles a string and runs it in this process: `runInThisContext` shares the globals, `runInNewContext` is not a security boundary, and `vm.Script` only defers the same call.                                                                                                                                                                                                   | A literal source, including one followed by a trailing comment, a call with no source, a receiver that is not the literal `vm` (`myvm.runInThisContext(...)`, `ns.vm.runInThisContext(...)`), a bare callee after a destructuring, `vm.Script` without `new`, an alias taken before use, and whether the string is really attacker-controlled.                         |

## Testing

```sh
npm test
```

The harness lints each fixture, compares the reported lines and their diagnostic count with a declared expectation, and refuses a diagnostic whose message is not printable single-line text, so adding a rule means adding data, not new test plumbing.

## Releasing

`.github/workflows/publish.yml` publishes on a `v*` tag, so a release is a tag that matches the `version` in `package.json`:

```sh
git tag v1.0.0
git push origin v1.0.0
```

The job runs the suite, refuses a tag that disagrees with `package.json`, and publishes with `--provenance`, which is where the attestation on the registry page comes from. It authenticates with the `NPM_TOKEN` repository secret, an npm automation token with publish rights on this package. When that secret is missing the job stops before `npm publish`, rather than midway through it with a 401.

## License

MIT. See `LICENSE`.
