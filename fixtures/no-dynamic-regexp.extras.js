// Positive cases the review measured: a chain inside a new-expression argument, a sanitizer
// call, a result used again, a nested call, and two constructions on separate lines.
new RegExp(getPattern(x).toString());
new RegExp(escapeRegExp(input));
RegExp(payload, flags).exec(v);
foo(new RegExp(payload));
const t = new RegExp(payload).test(value);
RegExp(other).test(value);
