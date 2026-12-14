# noBufferAllocUnsafe

`Buffer.allocUnsafe` and `Buffer.allocUnsafeSlow` return a buffer whose memory is not zeroed. Anything that reads the buffer before writing the whole of it returns whatever the previous allocation left in that memory, which can be another request's payload. The rule reports the allocations that skip the zero fill, because the leak happens before any later code can be blamed.

## Severity and config key

Severity `warn`, the default for every rule in this package: visible in a normal `biome lint` run and blocking only under `--error-on-warnings`, which `biome ci` needs as well: on Biome 2.6.10 a plain `biome ci` exits 0 while it only warns. The config key is `biome-security/noBufferAllocUnsafe`.

## Cases

Each row has a fixture line, so the harness asserts it.

| Case     | Code                                              | Result                                                       |
| -------- | ------------------------------------------------- | ------------------------------------------------------------ |
| positive | `Buffer.allocUnsafe(1024)`                        | reported: memory that was not zeroed                         |
| positive | `Buffer.allocUnsafeSlow(64)`                      | reported: the same hole, synchronously sized                 |
| positive | `const { allocUnsafe } = Buffer; allocUnsafe(16)` | reported on the call: the destructured name loses its origin |
| positive | `Buffer.allocUnsafe()`                            | reported: no argument at all is still an unsafe allocation   |
| positive | `Buffer.allocUnsafe(1024, 0)`                     | reported: any argument list                                  |
| negative | `Buffer.alloc(1024)`                              | not reported: zeroed by definition                           |
| negative | `Buffer.from(payload)`                            | not reported: copies existing data                           |
| negative | `new Buffer(1024)`                                | not reported here: `nursery/noBufferConstructor` owns it     |
| negative | `const member = Buffer.allocUnsafeSlow`           | not reported: a member read, no call                         |
| negative | `buf.allocUnsafe(16)`                             | not reported: the receiver is not `Buffer`                   |
| negative | `ns.Buffer.allocUnsafe(16)`                       | not reported: one receiver segment only                      |
| negative | `allocUnsafeOnce(16)`                             | not reported: the name is not one of the two                 |

The first branch matches the literal `Buffer` receiver with either method name and any argument list, including none. The second branch matches a bare `allocUnsafe(...)` or `allocUnsafeSlow(...)` call, which is how the rule reaches the destructured form the issue named. The argument-list cases live in `fixtures/no-buffer-alloc-unsafe.boundary.js`; the rest of the table is `fixtures/no-buffer-alloc-unsafe.js` and `fixtures/no-buffer-alloc-unsafe.safe.js`.

## What it does not catch

The silences a fixture can pin have a line in the safe fixture, so a change in the rule shows up as a failing assert rather than a stale sentence. The rest are named because no fixture can express them.

- `new Buffer(size)`. Biome 2.6.10 ships `nursery/noBufferConstructor` for it, and this package does not duplicate it. Measured on 2.6.10, that rule stays silent on `Buffer.allocUnsafe`, which is why this one exists.
- A receiver that is not the literal `Buffer`: `buf.allocUnsafe(16)`, `ns.Buffer.allocUnsafe(16)`, a re-exported helper, or the module reached through `require("node:buffer")`. The callee is anchored the same way as every rule in this package.
- A member read without a call, such as `const allocUnsafe = Buffer.allocUnsafeSlow`.
- An alias taken before use: `const a = Buffer.allocUnsafe; a(16)` stays silent, because the callee is a variable with no receiver.
- A value that arrives through a wrapper, a class field or another file. GritQL has no dataflow.
- A length that was validated first. The rule reports the allocation, not the flow, so a bounded `Buffer.allocUnsafe(Math.min(n, MAX))` still reports.
- Whether the buffer is fully written before its first read. That is the actual safety condition, and no syntactic rule can decide it.

One false positive is deliberate and pinned by the bare-call fixture line: any `allocUnsafe(...)` call reports, whatever the function turns out to be. The destructured form needs it, GritQL cannot tell the two apart, so a local helper that happens to share the name reports as well.

## How to fix

Use `Buffer.alloc`, which zero-fills:

```js
const buf = Buffer.alloc(1024);
```

Keep `Buffer.allocUnsafe` only where the whole buffer is written before anything reads it, and say so at the call site:

```js
// Written entirely by readFully below; no byte is read before that returns.
const buf = Buffer.allocUnsafe(1024);
readFully(fd, buf);
```

`Buffer.allocUnsafeSlow` takes the same decision as `allocUnsafe`; it only skips the shared pool. Switching to `Buffer.alloc` costs the zero fill and removes the leak.

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. The per-rule name (`lint/plugin/noBufferAllocUnsafe`) is accepted but has no effect on Biome 2.6.10 and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: the whole buffer is written by readFully before any read
const buf = Buffer.allocUnsafe(1024);
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
