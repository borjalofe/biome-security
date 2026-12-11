// Cases for noCryptoPrng: the deprecated crypto PRNG chosen instead of randomBytes,
// randomUUID or getRandomValues. Every non-comment line is a positive case and must be
// reported exactly once.
const crypto = require("node:crypto");
const other = require("node:crypto");
crypto.pseudoRandomBytes(16);
crypto.prng(16);
require("node:crypto").pseudoRandomBytes(16);
pseudoRandomBytes(16);
prng(16);
other.pseudoRandomBytes(16);
someLib.prng(16);
