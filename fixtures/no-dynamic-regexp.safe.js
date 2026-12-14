// Cases that must stay silent for noDynamicRegexp.
// A quoted literal, a template with no substitution, a regex literal, a member call,
// a call whose argument holds a chain, and a construction with no argument at all.
new RegExp("^[a-z]+$");
/^[a-z]+$/.test(value);
new RegExp(`^[a-z]+$`);
x.RegExp(payload);
RegExp(getPattern(x).toString());
new RegExp();
