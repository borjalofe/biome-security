// Cases for noCryptoPrng that must stay silent: the documented replacements, a member read
// without a call, a computed key and the constructor form.
const crypto = require("node:crypto");
crypto.randomBytes(16);
crypto.randomUUID();
crypto.webcrypto.getRandomValues(buf);
require("node:crypto").randomBytes(16);
const generate = crypto.pseudoRandomBytes;
crypto["pseudoRandomBytes"](16);
new crypto.pseudoRandomBytes(16);
