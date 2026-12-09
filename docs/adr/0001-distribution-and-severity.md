# 1. Distribution shape and severity model

- Status: accepted
- Date: 2026-12-09

## Context

Biome 2.6.0 loads plugin packages from `node_modules`. Three choices decide how this package ships
and how strict it is: where the rules are declared, where a rule's severity is expressed, and how
one rule set serves both a developer's editor and CI.

Everything below was measured against `@biomejs/biome` 2.6.10. No claim here comes from
documentation alone.

## Decision 1: the package is a manifest plus GritQL files

`biome-manifest.json` sits at the package root with `"version": 1`, declares the rules under
`plugins.rules` as `{ "<ruleName>": "./rules/<file>.grit" }`, and lists the recommended set under
`plugins.presets.recommended`. `package.json` exposes the manifest as `"./biome":
"./biome-manifest.json"`, so a consumer writes `"plugins": ["biome-security/noHtmlSinkProp"]` or
`"plugins": ["biome-security/presets/recommended"]` and never a path into `node_modules`.

The manifest has to satisfy two validators, and they do not agree. The shipped JSON Schema
(`node_modules/@biomejs/biome/manifest_schema.json`) requires only `version`; an empty rule list
passes it. Biome's own loader is stricter and rejects a manifest with nothing to offer:

```
biome-manifest.json:1:1 deserialize
  The Biome manifest must contain at least one rule or configuration.
```

So a valid manifest cannot exist before its first rule. The file lands in the same commit that adds
`noHtmlSinkProp`, not in the skeleton commit. Excluding it from `biome ci` would hide the problem
instead of fixing it, and shipping it as it is would fail every consumer that loads the package.

Only the loader is checked, not the shipped schema. A hand-written draft-2020-12 validator was
deleted because the loader rejects every corruption a schema check caught in practice: a missing
rule file, a preset naming an undeclared rule, an empty manifest, `version: "1"` and an unknown
top-level key. `test/load-package.js` assembles the package from `package.json` and its `files`
array in a temp directory, loads `biome-security/noHtmlSinkProp` and
`biome-security/presets/recommended` from the `node_modules` of a throwaway project, and keeps the
two invariants the loader does not check: every declared rule path exists in the package, and every
preset names a declared rule. A partial JSON Schema reimplementation in the first pull request of a
new repository costs more than it buys.

## Decision 2: severity lives in the rule, not in the consumer config

Biome 2.6.10 has no configuration key for a plugin rule's severity. Both shapes a reader expects
are rejected as unknown keys: `rules.plugins.<name>` and `rules.<name>`. The only place a plugin
rule's severity exists is its own `register_diagnostic(..., severity = "...")` call inside the
GritQL file.

Consequences: every consumer gets the severity we ship, and the GritQL file is the single source of
truth for it. Changing severity per project is out of reach until Biome exposes a key for it; the
workaround, if one is ever needed, is a second rule name with a different severity, not a config
override.

## Decision 3: ship `warn`, block on it in CI with `--error-on-warnings`

Because decision 2 fixes severity at the rule, a single value has to serve two environments with
opposite needs: an editor should show a finding without refusing to save, and CI should refuse to
merge.

Measured behaviour of a rule registered with `severity = "warn"`:

| Command                          | Exit                     |
| -------------------------------- | ------------------------ |
| `biome lint`                     | 0, with warnings printed |
| `biome lint --error-on-warnings` | 1                        |

So the rule ships as `warn`, local runs stay non-blocking, and CI adds one flag. No duplicated rule
set, no separate CI-only manifest, no `error` severity that would block a developer's plain
`biome lint`. The test harness runs every fixture with `--error-on-warnings` and asserts the exit
code, which pins this split.

The alternative, shipping `error`, was rejected: it makes a report of a documented false positive
(the sanitizer case) impossible to work around locally without disabling the rule entirely.

## Decision 4: publish on a `v*` tag with a repository token

Measured on the Node 22 toolchain this repository targets: npm 10.9.8 has no OIDC trusted-publishing
authentication, and its only request to a token endpoint belongs to the provenance check.
`actions/setup-node` with `registry-url` writes
`//registry.npmjs.org/:_authToken=${NODE_AUTH_TOKEN}` into `.npmrc`, and npm leaves that reference
literal when the variable is unset, so `npm publish` presents a bogus token and fails with 401.

So `.github/workflows/publish.yml` maps the repository secret `NPM_TOKEN` to `NODE_AUTH_TOKEN` on the
publish step, and a step before `npm ci` fails when the secret is empty. The failure names the
secret instead of arriving as a 401 after the suite has run. `--provenance` keeps its
`id-token: write` permission. The secret is an npm automation token with publish rights on this
package, and no token value belongs in the repository.
