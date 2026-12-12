# Quickstart

One runnable example per rule, measured against the published package. Each section creates a file,
lints it, and shows the exact diagnostic the reporter prints.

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

## All six, and the CI gate

The six files from above are in the same directory, so one command reports all of them:

```sh
npx biome lint --error-on-warnings .
```

```text
Found 6 warnings.
```

That run exits 1: `--error-on-warnings` is what turns a `warn` into a failing check, and it is the
flag to put in CI when the project runs `biome lint`. `biome ci` already exits 1 when it emits a
warning, so a project that gates on `biome ci` needs no extra flag.

## When a rule does not fire

- The `plugins` array belongs at the top level of `biome.json`, not under `linter` or `rules`.
- The entry is a package path such as `biome-security/presets/recommended` or
  `biome-security/noObjectInjection`, never a path into `node_modules` and never a `.grit` file
  from the package.
- Biome older than 2.6.0 cannot load a plugin package from `node_modules`.
- Each rule's own page under [`docs/rules`](rules) lists the shapes it deliberately stays silent
  on, so a report-free run may be a documented boundary rather than a miss.
