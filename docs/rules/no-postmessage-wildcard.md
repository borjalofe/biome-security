# noPostmessageWildcard

- Severity: `warn`
- Config key: `biome-security/noPostmessageWildcard`
- Language: JavaScript and TypeScript, no type information, no dataflow, no cross-file resolution

Reports a call to `postMessage` whose target origin is the `"*"` string literal. The wildcard origin says "deliver this to any origin that owns the frame", so the payload crosses a trust boundary the caller never chose: an iframe that was navigated elsewhere, an opener that changed origin, or a window someone else opened. Biome 2.6.10 has no rule for `postMessage` on either side of the channel.

## Cases

| Case     | Code                                                     | Expected     |
| -------- | -------------------------------------------------------- | ------------ |
| positive | `window.postMessage(payload, "*")`                       | reported     |
| positive | `parent.postMessage(payload, '*')`                       | reported     |
| positive | `frame.contentWindow.postMessage(payload, "*")`          | reported     |
| positive | `window.top.postMessage(payload, "*")`                   | reported     |
| positive | `port.postMessage(payload, "*")`                         | reported     |
| positive | `window.postMessage(payload, "*", [buffer])`             | reported     |
| negative | `window.postMessage(payload, "https://app.example.com")` | not reported |
| negative | `window.postMessage(payload, origin)`                    | not reported |
| negative | `window.postMessage(payload)`                            | not reported |
| negative | `worker.postMessage(payload, [buffer])`                  | not reported |

## Which receiver is caught

The callee is a member call named `postMessage`, and the receiver is not constrained, so the rule reaches every receiver the browser offers: `window`, `parent`, `top`, `self`, `globalThis`, a frame's `contentWindow`, a chain such as `window.top`, and a `MessagePort` reached through a `window.parent` or `opener` chain. The positive fixture pins each of those shapes.

The second argument is the target origin. A third argument, the transfer list or the options object, does not hide the finding: `postMessage(payload, "*", [buffer])` reports.

## What it does not catch

- A bare call: `postMessage(payload, "*")` stays silent, because a bare callee has no receiver to check and a locally defined function of the same name would be a false positive. The safe fixture pins it.
- A computed key: `window["postMessage"](payload, "*")` stays silent, and the safe fixture pins it too.
- An origin held in a variable: `window.postMessage(payload, target)` is silent. The rule reads the literal, so a constant that resolves to `"*"` is invisible to it.
- A wildcard in the payload position: `window.postMessage("*", origin)` is silent, because the rule reports the origin argument only.
- A template literal origin, even one with no substitution: `postMessage(payload, ` + "`*`" + `)` is silent. Only the two string literal spellings report.
- A handler that never checks `event.origin` on the receiving side. That needs flow analysis, and it is the other half of the same problem.

## Fixing a report

Name the origin that should receive the message:

```js
const target = "https://app.example.com";
frame.contentWindow.postMessage(payload, target);
```

When the receiving document is known only at runtime, compare on the receiving side before using `event.data`:

```js
window.addEventListener("message", (event) => {
  if (event.origin !== "https://app.example.com") return;
  handle(event.data);
});
```

An allow-list of origins covers the case where more than one sender is legitimate.

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. Measured on Biome 2.6.10, the per-rule name (`lint/plugin/noPostmessageWildcard`) is accepted but has no effect, and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: the sandboxed frame is same-origin and holds no user data
frame.contentWindow.postMessage(payload, "*");
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
