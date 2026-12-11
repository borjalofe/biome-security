// Cases for noObjectInjection that must stay silent: a literal key, a substitution-free template
// literal, a numeric key, a static member, and a computed member whose only job is to be read.
const store = {};
store["static"] = value;
store[`fixed`] = value;
store[0] = value;
store.plain = value;
read(store[userKey]);
!store[userKey];
delete store["static"];
