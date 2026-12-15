# noHardcodedIp

A literal address in application code pins one environment. It resolves no DNS name, so the TLS certificate cannot match the host a reader expects, and every deployment that inherits the literal talks to the same machine whatever the environment or the egress policy says.

## Severity and config key

Severity `info`. The rule informs and never blocks a build, not even under `biome lint --error-on-warnings`. The config key is `biome-security/noHardcodedIp`.

## Cases

| Case     | Code                            | Result       |
| -------- | ------------------------------- | ------------ |
| positive | `"http://10.0.0.5:8080/api"`    | reported     |
| positive | `"https://192.168.1.20/health"` | reported     |
| negative | `"http://127.0.0.1:3000"`       | not reported |
| negative | `"https://api.example.com"`     | not reported |

The rule reads the text of a string literal. Both patterns are full matches on the literal, quotes included, so the address must be the whole host of a `http://` or `https://` URL. The four octets are range checked, which keeps `999.1.1.1` silent, and the only text allowed after the address is an optional port and an optional path, query or fragment.

The loopback exception covers the whole `127.0.0.0/8` range, not only `127.0.0.1`, so `http://127.4.5.6/x` stays silent too. The scheme is read case insensitively: `HTTP://10.0.0.5/x` is reported.

## What it does not catch

- An address assembled at runtime, through a variable, a template substitution or a concatenation. There is no dataflow and no cross-file resolution.
- IPv6 literals, and a literal such as `https://[::1]/health`, which is the IPv6 loopback and is silent anyway.
- A bare address with no scheme, such as `"10.0.0.5"`, and any scheme other than `http` or `https`, such as `ftp://10.0.0.5`.
- A template literal holding a URL, such as a backtick string with no substitution, and an object key that holds one: neither is the string literal node the rule matches.
- An address embedded in prose, such as `"see http://10.0.0.5"`, because the pattern must match the whole literal.
- A hostname that merely starts with an address, such as `"https://10.0.0.5.example.com/x"`, because a label must follow the fourth octet directly.

The boundary fixture (`fixtures/no-hardcoded-ip.boundary.js`) pins every one of those cases, and the safe fixture (`fixtures/no-hardcoded-ip.safe.js`) pins loopback, a hostname, the IPv6 loopback, a bare address, another scheme and an address inside prose. The extras fixture (`fixtures/no-hardcoded-ip.extras.js`) pins the octet maxima and the top of the loopback range, an uppercase loopback scheme, an octet above 255, an IPv6 literal and an address assembled at runtime, and the TypeScript fixture (`fixtures/no-hardcoded-ip.typescript.ts`) pins that a typed string literal is the same node.

## How to fix

Put the host in configuration or an environment variable, so each deployment resolves its own address:

```js
const host = process.env.API_HOST ?? "http://localhost:3000";
```

## Suppressing a report

Severity `info` never fails a build, so a suppression is only about noise. A plugin diagnostic is suppressed with the `lint/plugin` category; the per-rule name (`lint/plugin/noHardcodedIp`) is accepted but has no effect on Biome 2.6.10 and Biome warns about it:

```js
// biome-ignore lint/plugin: the packaged appliance image always answers on this address
const host = "http://10.0.0.5:8080/api";
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line, so keep the reason specific.
