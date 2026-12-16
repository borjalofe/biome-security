# Quickstart

One runnable example per rule, measured against the `biome-security` 1.2.1 package. Each section
creates a file, lints it, and shows the exact diagnostic the reporter prints.

## Setup

```sh
mkdir biome-security-quickstart && cd biome-security-quickstart
npm init -y
npm install --save-dev biome-security @biomejs/biome
printf '%s\n' '{"plugins": ["biome-security/presets/recommended"]}' > biome.json
```

The `plugins` array takes package paths, not paths into `node_modules`: Biome resolves
`biome-security/presets/recommended` through the package manifest, and it needs Biome 2.6.0 or
newer to do so.

The reporter prints the file, the line and the column, marks the diagnostic `plugin`, and then the
message. The blocks below quote the message and the summary line, which do not depend on the
terminal width.

## `noHtmlSinkProp`

```sh
printf '%s\n' 'el.innerHTML = value;' > html-prop.js
npx biome lint html-prop.js
```

```text
! Assignment to innerHTML with a non-static value can execute attacker-controlled markup. Build a sanitized DOM node instead, or assign a static literal.
Found 1 warning.
```

`npx biome lint html-prop.js` exits 0 because every rule ships as a warning.

## `noHtmlSinkMethod`

```sh
printf '%s\n' 'document.write(payload);' > html-method.js
npx biome lint html-method.js
```

```text
! document.write parses its argument as markup, so a non-static value can execute attacker-controlled code. Build a DOM node with createElement and textContent, or sanitize the markup first.
Found 1 warning.
```

## `noDynamicImport`

```sh
printf '%s\n' 'import(specifier);' > dynamic-import.js
npx biome lint dynamic-import.js
```

```text
! import() resolves its specifier at runtime, so a value that is not a static string selects the module. Map the allowed names to known modules with an explicit object or switch so an attacker cannot reach anything outside the map.
Found 1 warning.
```

## `noChildProcessNonliteral`

```sh
printf '%s\n' 'exec(command);' > child-process.js
npx biome lint child-process.js
```

```text
! A child_process command built from runtime data reaches the shell as a string, so a value from a request becomes a command line. Pass the command as a literal and the data as separate arguments, for example execFile('git', ['log', ref]), or drop the shell entirely.
Found 1 warning.
```

## `noCryptoPrng`

```sh
printf '%s\n' 'crypto.pseudoRandomBytes(16);' > crypto-prng.js
npx biome lint crypto-prng.js
```

```text
! crypto.pseudoRandomBytes and crypto.prng are deprecated aliases that name a pseudo-random generator and are no longer supported. Use crypto.randomBytes, crypto.randomUUID or crypto.getRandomValues, which state the guarantee the caller gets.
Found 1 warning.
```

## `noObjectInjection`

```sh
printf '%s\n' 'settings[key] = value;' > object-injection.js
npx biome lint object-injection.js
```

```text
! This writes a property whose name is not a literal, so the caller decides which property is reached. Name the property with a string literal or a substitution-free template literal, or keep the name in a map the code owns.
Found 1 warning.
```

## `noPostmessageWildcard`

```sh
printf '%s\n' 'window.postMessage(payload, "*");' > postmessage-wildcard.js
npx biome lint postmessage-wildcard.js
```

```text
! A wildcard target origin hands the payload to any origin that owns this frame or opener, so a value from one site reaches another. Pass the exact origin that should receive it, for example postMessage(payload, 'https://app.example.com').
Found 1 warning.
```

## `noUnsafeTlsOption`

```sh
printf '%s\n' 'tls.connect({ rejectUnauthorized: false });' > tls-option.js
npx biome lint tls-option.js
```

```text
! Certificate validation is off for this connection, so any certificate is accepted and whoever sits in the path can read and rewrite the traffic. Keep verification on, or trust the right CA with ca: fs.readFileSync('ca.pem').
Found 1 warning.
```

## `noWeakCrypto`

```sh
printf '%s\n' 'crypto.createHash("md5");' > weak-crypto.js
npx biome lint weak-crypto.js
```

```text
! This algorithm is broken: MD5 and SHA-1 collide in practice, and DES and RC4 are broken ciphers. Use SHA-256 or stronger for integrity, AES-GCM for encryption, and Argon2 or scrypt for passwords.
Found 1 warning.
```

## `noPermissiveCors`

```sh
printf '%s\n' 'app.use(cors({ origin: "*" }));' > permissive-cors.js
npx biome lint permissive-cors.js
```

```text
! A wildcard origin lets any site read what this server sends, and next to credentials it hands every session to whichever page asks. Echo one origin from an allowlist instead: cors({ origin: allowlist }).
Found 1 warning.
```

## `noOpenRedirect`

```sh
printf '%s\n' 'res.redirect(next);' > open-redirect.js
npx biome lint open-redirect.js
```

```text
! A redirect target taken from the request lets an attacker use this domain as a springboard to another site. Accept only a relative path, or resolve the target against an allowlist of hosts and reject anything else.
Found 1 warning.
```

## `noBufferAllocUnsafe`

```sh
printf '%s\n' 'Buffer.allocUnsafe(16);' > buffer-alloc.js
npx biome lint buffer-alloc.js
```

```text
! Buffer.allocUnsafe returns memory that was not zeroed, so a read before a full write exposes whatever the previous allocation left there. Use Buffer.alloc, or allocUnsafe only when the whole buffer is written before any read.
Found 1 warning.
```

## `noVmRunInThisContext`

```sh
printf '%s\n' 'vm.runInThisContext(code);' > vm-context.js
npx biome lint vm-context.js
```

```text
! Running a string as code through the vm module gives no isolation worth relying on: the code runs in this process with its globals and its memory. Do not run strings as code; if a sandbox is genuinely required, use an isolated process with no host bindings and a timeout.
Found 1 warning.
```

## `noDynamicScriptTag`

```sh
printf '%s\n' 'script.src = payload;' > dynamic-script.js
npx biome lint dynamic-script.js
```

```text
! A script element whose source is not a literal loads and runs code from wherever the URL points, outside the bundles the page CSP covers. Load code from a fixed allowlist of URLs or ship it in your bundle, and keep a nonce-based CSP for what remains.
Found 1 warning.
```

## `noDocumentDomain`

```sh
printf '%s\n' 'document.domain = payload;' > document-domain.js
npx biome lint document-domain.js
```

```text
! document.domain relaxes the same-origin policy for the whole page and is deprecated in browsers: once it is set, a script from another origin on the same site can reach this page's DOM. Use postMessage with an explicit target origin, or serve both pages from one origin.
Found 1 warning.
```

## `noDynamicRegexp`

```sh
printf '%s\n' 'new RegExp(pattern);' > dynamic-regexp.js
npx biome lint dynamic-regexp.js
```

```text
! A pattern built at runtime can carry alternation, anchors and nesting chosen by whoever supplies the input, which widens what the check accepts and opens a regular expression denial of service. Escape the input before it reaches the pattern, or use includes when a real pattern is not needed.
Found 1 warning.
```

## `noNonLiteralFsPath`

```sh
printf '%s\n' 'fs.readFile(payload, cb);' > fs-path.js
npx biome lint fs-path.js
```

```text
! A path argument assembled at runtime lets whoever supplies the value choose the file this call reaches. Resolve the path against a fixed base directory, assert it still starts with that base, and keep the path literal wherever the file is fixed.
Found 1 warning.
```

## `noHtmlMethodCall`

```sh
printf '%s\n' '$(el).html(payload);' > html-method-call.js
npx biome lint html-method-call.js
```

```text
! jQuery parses the argument of .html(), .append() and .prepend() as markup, so a string assembled at runtime can carry script chosen by whoever supplies the value. Use .text() for text, or build a node with the DOM API and insert that.
Found 1 warning.
```

## `noInsecureUrlLiteral`

```sh
printf '%s\n' 'fetch("http://internal.corp/token");' > insecure-url.js
npx biome lint insecure-url.js
```

```text
i A plaintext or ftp URL literal sends credentials and payloads in the clear. Use https://, and keep the loopback exception for local development instead of disabling the rule.
Found 1 info.
```

## `noWeakRandomInSecurityContext`

```sh
printf '%s\n' 'user.resetToken = Math.random();' > weak-random.js
npx biome lint weak-random.js
```

```text
i Math.random() is predictable, so a value a security context named with token, secret, password, salt, nonce, csrf, session, key or id is guessable. Use crypto.randomUUID() or crypto.randomBytes, and keep Math.random() for animation, jitter and sampling.
Found 1 info.
```

## `noInsecureCookieFlags`

```sh
printf '%s\n' 'res.cookie("sid", v, { httpOnly: false });' > cookie-flags.js
npx biome lint cookie-flags.js
```

```text
! An insecure cookie flag lets script read this cookie or lets it travel in the clear. Set httpOnly: true, secure: true and an explicit sameSite, and spell SameSite=None only for a cookie meant for a cross-site context.
Found 1 warning.
```

## `noTimingUnsafeCompare`

```sh
printf '%s\n' 'if (token === expected) allow();' > timing-compare.js
npx biome lint timing-compare.js
```

```text
i An equality check stops at the first differing byte, so its running time leaks how much of a secret matched. Compare equal-length buffers with crypto.timingSafeEqual.
Found 1 info.
```

## `noInvisibleCharacters`

```sh
printf 'ad\342\200\214min(1);\n' > invisible-chars.js
npx biome lint invisible-chars.js
```

```text
! An invisible character in an identifier: the name a reader sees is not the name that runs. Delete the character.
Found 1 warning.
```

## `noHardcodedIp`

```sh
printf '%s\n' 'fetch("https://192.168.1.20/health");' > hardcoded-ip.js
npx biome lint hardcoded-ip.js
```

```text
i A literal address pins one environment and bypasses DNS, the certificate name and the egress policy. Move the host into configuration or an environment variable so each deployment resolves its own address.
Found 1 info.
```

## All twenty-four, and the CI gate

The twenty-four files from above are in the same directory, so one command reports all of them:

```sh
npx biome lint --error-on-warnings .
```

```text
Found 20 warnings.
Found 4 infos.
```

That run exits 1 because of the warnings at least: `--error-on-warnings` is what turns a `warn`
into a failing check, and it is the flag to put in CI whichever command the project runs. A plain
`biome ci` exits 0 while it only warns, so a project that gates on `biome ci` needs the flag as
well. `noInsecureUrlLiteral`, `noWeakRandomInSecurityContext`, `noTimingUnsafeCompare` and
`noHardcodedIp` report at `info`, which never changes the exit code with or without the flag, so
a run that finds only those rules exits 0.

## When a rule does not fire

- The `plugins` array belongs at the top level of `biome.json`, not under `linter` or `rules`.
- The entry is a package path such as `biome-security/presets/recommended` or
  `biome-security/noObjectInjection`, never a path into `node_modules` and never a `.grit` file
  from the package.
- Biome older than 2.6.0 cannot load a plugin package from `node_modules`.
- Each rule's own page under [`docs/rules`](rules) lists the shapes it deliberately stays silent
  on, so a report-free run may be a documented boundary rather than a miss.
