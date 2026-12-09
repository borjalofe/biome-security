# biome-security

Security lint rules for [Biome](https://biomejs.dev), packaged as a plugin and written in GritQL. It covers injection sinks that Biome does not report natively and that the ESLint security plugins do.

## Status

Pre-release. Rules land one at a time, one pull request per rule. The 1.0.0 parity pack and the later milestones are tracked in the repository milestones.

## Requirements

- Biome 2.6.0 or newer, which is where plugin packages became loadable from `node_modules`.
- Node 22 or newer for the test harness.

## Install

```sh
npm install --save-dev biome-security
```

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

Every rule ships as `warn`: visible in a normal `biome lint` run and non-blocking. CI gets the blocking behaviour from `biome lint --error-on-warnings`, so one set of rules serves both environments. The reasoning is in `docs/adr/0001-distribution-and-severity.md`.

## Rules

| Rule (config key)                                   | Severity | Catches                                                                                                                                                                                                                                                        | Does not catch                                                                                                                                                            |
| --------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`noHtmlSinkProp`](docs/rules/no-html-sink-prop.md) | `warn`   | Assignment of a non-static value to `innerHTML` or `outerHTML` on any expression, including the inline computed key `el['innerHTML']`. The value may be an identifier, a concatenation, a template substitution or a call, and a sanitizer call still reports. | A static literal value, a template literal without a substitution, a key held in a variable, and any value that arrives through a wrapper, a class field or another file. |

## Testing

```sh
npm test
```

The harness lints each fixture and compares the reported lines with a declared expectation, so adding a rule means adding data, not new test plumbing.

## License

MIT. See `LICENSE`.
