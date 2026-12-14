// Positive cases for noDynamicRegexp.
// Every construction with a non-literal first argument reports once.
new RegExp(payload);
RegExp(`^${prefix}`);
new RegExp(pattern, flags);
RegExp(getPattern(x));
new RegExp("a" + b);
RegExp(payload).test(value);
new RegExp(payload).test(value);
