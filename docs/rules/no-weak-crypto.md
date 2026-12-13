# noWeakCrypto

MD5 and SHA-1 are broken for collision resistance, and DES and RC4 are broken as ciphers. Node still accepts every one of them by name, so a review only sees the choice at the call site.

## Severity and config key

Severity `warn`, the default for every rule in this package: visible in a normal `biome lint` run and blocking only under `--error-on-warnings` or `biome ci`. The config key is `biome-security/noWeakCrypto`.

## Cases

Each row has a fixture line, so the harness asserts it.

| Case     | Code                                        | Result                                                                       |
| -------- | ------------------------------------------- | ---------------------------------------------------------------------------- |
| positive | `crypto.createHash("md5")`                  | reported                                                                     |
| positive | `crypto.createHash('sha1')`                 | reported: either quote style                                                 |
| positive | `crypto.createCipheriv("des-cbc", key, iv)` | reported                                                                     |
| positive | `crypto.createHash("rc4")`                  | reported                                                                     |
| positive | `crypto.createHmac("md4", key)`             | reported: the hash call with a key is caught too                             |
| positive | `crypto.createCipheriv("des-ede3-cbc", …)`  | reported: the `des` prefix covers the three-key form                         |
| positive | `crypto.createCipheriv("rc2", key, iv)`     | reported                                                                     |
| positive | `crypto.createSign("sha1")`                 | reported                                                                     |
| positive | `alias.createHash("MD5")`                   | reported: the receiver is unconstrained and the name match ignores case      |
| positive | `createHash("sha1")`                        | reported: a bare callee, with no receiver at all                             |
| positive | `crypto.createHmac("sha1", key)`            | reported                                                                     |
| negative | `crypto.createHash("sha256")`               | not reported                                                                 |
| negative | `crypto.createHash("sha3-256")`             | not reported                                                                 |
| negative | `crypto.createHash("sha512")`               | not reported                                                                 |
| negative | `crypto.createHash("sha1sum")`              | not reported: the algorithm name is anchored, so a longer word is not `sha1` |
| negative | `crypto.createHmac("sha384", key)`          | not reported                                                                 |
| negative | `crypto.createCipheriv("aes-256-gcm", …)`   | not reported                                                                 |
| negative | `crypto.createCipheriv("aes-128-cbc", …)`   | not reported: the key size is not this rule's target                         |
| negative | `crypto.createHash(algorithm)`              | not reported: a variable, and GritQL has no dataflow                         |
| negative | `crypto.createSign("RSA-SHA1")`             | not reported: the OpenSSL spelling is not in the set                         |
| negative | `crypto.createHash()`                       | not reported: no argument to read                                            |
| negative | `helper("md5")`                             | not reported: the callee is anchored to the create family                    |
| negative | `crypto.createHashx("md5")`                 | not reported: the callee name is anchored                                    |
| negative | `const options = { algorithm: "md5" }`      | not reported: not a call                                                     |
| negative | `const digest = "md5"`                      | not reported: a weak name used as data                                       |

## What it does not catch

Every silence below has a line in the safe fixture, so a change in the rule shows up as a failing assert rather than a stale sentence.

- An algorithm held in a variable, read from configuration, or assembled at runtime. GritQL has no dataflow, so the literal never reaches the rule.
- The OpenSSL spelling of an old signature algorithm, as in `"RSA-SHA1"`. Node's modern spelling is `"sha1"`, which does report.
- Weak key sizes and iteration counts, which need arithmetic on the arguments: `iterations: 1000` is not visible to this rule.
- A weak name that arrives through a wrapper with another name, because the callee is anchored to the create family.

One over-match, stated because it is measured: the weak name is matched anywhere in the argument list, so a literal like `"md5"` passed as a second argument reports. In practice the algorithm is the first argument, and the engine version this package targets does not compile a first-argument-only pattern.

## How to fix

Use SHA-256 or stronger for integrity, AES-GCM for encryption, and a password hash for passwords:

```js
crypto.createHash("sha256");
crypto.createCipheriv("aes-256-gcm", key, iv);
```

MD5 stays acceptable for a non-security checksum, which is not this rule's target.

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. The per-rule name (`lint/plugin/noWeakCrypto`) is accepted but has no effect on Biome 2.6.10 and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: legacy cache key, not a security decision
const key = crypto.createHash("md5").update(blob).digest("hex");
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
