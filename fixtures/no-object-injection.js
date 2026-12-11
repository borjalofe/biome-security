// Cases for noObjectInjection: a write through a computed member whose key is not a literal.
// Every non-comment line is a positive case and must be reported exactly once. Line 10 is the
// documented false positive: an index is not a literal either.
box[userKey] = value;
box[userKey] += 1;
box[userKey]++;
++box[userKey];
delete box[userKey];
settings[payload].enabled = true;
arr[i] = value;
nested[box[userKey]].enabled = 1;
box["static"][userKey] = 1;
