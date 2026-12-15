# noInsecureCookieFlags

`httpOnly: false` hands a cookie to any script on the page, `secure: false` sends it over plain HTTP, and `SameSite=None` sends it on cross-site requests. Only the call site shows the flags.

## Severity and config key

Severity `warn`, the default for every rule in this package: visible in a normal `biome lint` run and blocking under `--error-on-warnings`, which `biome ci` needs as well: on Biome 2.6.10 a plain `biome ci` exits 0 while it only warns. The config key is `biome-security/noInsecureCookieFlags`.

## Cases

Each row has a fixture line, so the harness asserts it.

| Case     | Code                                                     | Result                                       |
| -------- | -------------------------------------------------------- | -------------------------------------------- |
| positive | `res.cookie("sid", v, { httpOnly: false })`              | reported                                     |
| positive | `res.cookie("sid", v, { secure: false })`                | reported                                     |
| positive | `` "Set-Cookie", `sid=${v}; SameSite=None` ``            | reported                                     |
| negative | `res.cookie("sid", v, { httpOnly: true, secure: true })` | not reported                                 |
| negative | `res.cookie("theme", v)`                                 | not reported: omitted flags are not detected |

The rest of the positive fixture pins the other shapes the rule reads:

| Case     | Code                                                              | Result                                                              |
| -------- | ----------------------------------------------------------------- | ------------------------------------------------------------------- |
| positive | `res.cookie("sid", v, { sameSite: "none" })`                      | reported: the three flags of the scope are all named                |
| positive | `"sid=" + v + "; SameSite=None"`                                  | reported: a plain string value in a `Set-Cookie` call               |
| positive | `res.cookie("sid", v, {\n  httpOnly: false,\n  secure: true,\n})` | reported once, on the line the call starts on                       |
| positive | `cookie("sid", v, { secure: false })`                             | reported: a bare callee is the same shape                           |
| positive | `cookieJar.cookie("sid", v, { secure: false })`                   | reported: the receiver is one identifier segment and is not checked |

The boundary fixture (`fixtures/no-insecure-cookie-flags.boundary.js`) and the safe fixture (`fixtures/no-insecure-cookie-flags.safe.js`) pin every navigation below:

| Case     | Code                                                                             | Result                                                                                  |
| -------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| positive | `res.cookie("sid", v, { secure: true, httpOnly: false })`                        | reported: the flag order does not matter                                                |
| positive | `res.cookie("sid", v, { sameSite: "None" })`                                     | reported: the value match ignores case                                                  |
| positive | ``res.setHeader("Set-Cookie", `sid=${v}; samesite=None`)``                       | reported: header names and the value match ignore case                                  |
| positive | `res.set({ "Set-Cookie": \`sid=${v}; SameSite=None\` })`                         | reported: the `Set-Cookie` literal and the value sit in one call                        |
| positive | `res.cookie("sid", v, { httpOnly: false, secure: false, sameSite: "none" })`     | reported once                                                                           |
| negative | `res.cookie("sid", v, { SameSite: "none" })`                                     | not reported: the option key is spelled `sameSite`                                      |
| negative | `res.cookie("sid", v, { "httpOnly": false })`                                    | not reported: a quoted option key is outside the regex                                  |
| negative | `res.cookie("sid", v, { httpOnly: isProduction, secure: behindTls })`            | not reported: a flag whose value is an expression                                       |
| negative | `res.cookie("sid", v, options)`                                                  | not reported: options passed by variable                                                |
| negative | `res.cookie("sid", v, { secure: "false" })`                                      | not reported: the string is not the boolean                                             |
| negative | `res.cookie("sid", v, { sameSite: "lax" })`                                      | not reported: `Lax` is not this rule's target                                           |
| negative | `res.cookie("sid", v, { only: true })`                                           | not reported: no flag named                                                             |
| negative | `res.cookies("sid", v, { secure: false })`                                       | not reported: the callee is anchored on `cookie`                                        |
| negative | `setCookie("sid", v, { secure: false })`                                         | not reported: the callee name is anchored                                               |
| negative | `ns.mod.cookie("sid", v, { secure: false })`                                     | not reported: the callee regex admits one receiver segment                              |
| negative | `app.route("/x").cookie("sid", v, { secure: false })`                            | not reported: a chain is outside the callee regex                                       |
| negative | `res.setHeader("Set-Cookie", serialize({ sameSite: "none" }))`                   | not reported: no `SameSite=None` spelling in the call                                   |
| negative | ``res.setHeader("Set-Cookie", `sid=${v}; SameSite=Lax`)``                        | not reported: `Lax` is not the value the scope names                                    |
| negative | ``res.setHeader("Set-Cookie", `sid=${v}; HttpOnly; Secure`)``                    | not reported: there is no `SameSite=None`                                               |
| negative | `res.setHeader("Set-Cookie", cookieValue)`                                       | not reported: the header value is a variable                                            |
| negative | ``res.setHeader("Set-Cookie", `sid=${v}; SameSite=${sameSite}`)``                | not reported: the value is an expression                                                |
| negative | `const header = "SameSite=None"`                                                 | not reported: not inside a `Set-Cookie` call                                            |
| negative | `headers["Set-Cookie"] = \`sid=${v}; SameSite=None\`;`                           | not reported: an assignment is not a call, so the header branch cannot see both strings |
| negative | `const cookieOptions = { httpOnly: false }; res.cookie("sid", v, cookieOptions)` | not reported: an object held in a variable                                              |

The TypeScript fixture (`fixtures/no-insecure-cookie-flags.ts`) covers the typed form: `res.cookie("sid", v, { httpOnly: false })` reports and `{ httpOnly: true, secure: true }` does not.

## What it does not catch

Every silence below has a line in the safe or boundary fixture, so a change in the rule shows up as a failing assert rather than a stale sentence.

- An omitted flag. `res.cookie("theme", v)` passes because absence is not a pattern, which is the main gap this rule leaves: a cookie with no options at all is still readable from script and travels in the clear. A complete check needs a whole-program view of every cookie the server sets, which a GritQL plugin does not have.
- Options passed by variable, as in `res.cookie("sid", v, options)`. Only an inline object literal is visible, and GritQL has no dataflow.
- A flag whose value is an expression rather than a literal, as in `httpOnly: !isProd` or `secure: behindTls`.
- A quoted option key, `{ "httpOnly": false }`, and the wrong case `{ SameSite: "none" }`. Option keys are matched in their exact spelling because object keys are case-sensitive.
- A `Set-Cookie` header set outside a call, as in an assignment such as `headers["Set-Cookie"] = value` with `value` holding the flags, and a bare `SameSite=None` string in another role. The header branch needs a call that carries both strings, so the `res.set({...})` form is reported while the assignment form is not.
- A callee with a deeper namespace (`ns.mod.cookie(...)`) or a chain (`app.route("/x").cookie(...)`), and a different name such as `setCookie(...)` or `res.cookies(...)`. The receiver is not type-checked: `cookieJar.cookie(...)` matches like `res.cookie(...)`.
- Any construct that reads the flags from configuration or builds the header in another module. There is no cross-file resolution.

## How to fix

Set every flag, and keep `SameSite=None` only for a cookie that a cross-site context needs:

```js
res.cookie("sid", v, { httpOnly: true, secure: true, sameSite: "lax" });
res.setHeader("Set-Cookie", `sid=${v}; HttpOnly; Secure; SameSite=Lax`);
```

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. The per-rule name (`lint/plugin/noInsecureCookieFlags`) is accepted but has no effect on Biome 2.6.10 and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: legacy cookie the payment provider reads from script
res.cookie("legacy", v, { httpOnly: false });
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
