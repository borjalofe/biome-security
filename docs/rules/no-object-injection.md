# noObjectInjection

- Severity: `warn`
- Config key: `biome-security/noObjectInjection`
- Language: JavaScript and TypeScript, no type information, no dataflow, no cross-file resolution

Reports a write through a computed member whose key is not a literal. `obj[userKey] = value` reaches a property whose name comes from data, and the same holds for the compound forms, the update forms and `delete`. That is the shape a prototype-pollution or an attacker-chosen-field report starts from: the caller decides which property is written. The rule reports the write, not the flow, so a validated key in the same expression still reports.

## Cases

| Case     | Code                            | Expected                 |
| -------- | ------------------------------- | ------------------------ |
| positive | `obj[userKey] = value`          | reported                 |
| positive | `obj[userKey] += 1`             | reported                 |
| positive | `obj[userKey]++`                | reported                 |
| positive | `delete obj[userKey]`           | reported                 |
| positive | `settings[payload].enabled = 1` | reported                 |
| negative | `obj["static"] = value`         | not reported             |
| negative | `obj.key = value`               | not reported             |
| positive | `arr[i] = value`                | reported, false positive |

The last row is a documented false positive. An identifier used as an index is not a literal, so an array loop reports. A numeric literal does not: `arr[0] = value` stays silent, because the rule accepts only string and template literals as names and a number cannot name `__proto__`.

## What it does not catch

- A numeric literal key: `store[0] = value` stays silent. The safe fixture pins it.
- A substitution-free template literal key: ``store[`fixed`] = value`` stays silent, and a template with a substitution reports.
- A computed member that is only read: `read(obj[userKey])`, `!obj[userKey]` and `typeof obj[userKey]` stay silent. The safe fixture pins two of them.
- Prototype pollution reached through a parser or a merge helper in another file. That needs dataflow.
- Aliasing the property into a variable before the write, and any key that arrives through a wrapper, a class field or another file.
- A sanitized key. The rule reports the sink, not the flow, so a validation call in the same expression still reports.

## Fixing a report

Name the property at the call site:

```js
obj.staticName = value;
obj["staticName"] = value;
const fields = new Map();
fields.set(userKey, value);
```

When the key genuinely comes from data, keep the accepted names in a map or a set the code owns and reject anything else before the write. A plain object carries the prototype chain, so `obj[userKey] = value` with `userKey === "__proto__"` mutates the prototype instead of the record.

## Suppressing a report

A plugin diagnostic is suppressed with the `lint/plugin` category. Measured on Biome 2.6.10, the per-rule name (`lint/plugin/noObjectInjection`) is accepted but has no effect, and Biome warns about it, so the category is the only form that works:

```js
// biome-ignore lint/plugin: the key is validated against an allow-list on the line above
obj[userKey] = value;
```

The category is coarser than the rule: one suppression silences every plugin diagnostic on that line. Keep the reason specific so the review sees why.
