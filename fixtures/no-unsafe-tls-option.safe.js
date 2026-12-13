// Safe cases for noUnsafeTlsOption.
// These are the lines the rule leaves alone, which is not the same as safe code:
// a ternary or Boolean(0) can still evaluate to false at runtime. The fixture
// pins rule silence, not semantics.
const https = require("https");
const fs = require("fs");

https.request(url, { rejectUnauthorized: true });
new https.Agent({ keepAlive: true, rejectUnauthorized: true });
const options = { rejectUnauthorized: (false) };
const conditional = { rejectUnauthorized: enforce ? false : true };
const shorthand = { rejectUnauthorized };
const unrelated = { other: false };
const derived = { rejectUnauthorized: Boolean(0) };
const named = { rejectUnauthorized: myRejectUnauthorized, other: false };
const similar = { rejectUnauthorizedx: false };
const trusted = { ca: fs.readFileSync("ca.pem"), rejectUnauthorized: true };
const agentOptions = { keepAlive: true };
agentOptions.rejectUnauthorized = false;
const configured = { rejectUnauthorized: settings.rejectUnauthorized };
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "1";
process.env.NODE_TLS_REJECT_UNAUTHORIZED = false;
process.env["NODE_TLS_REJECT_UNAUTHORIZED"] = "0";
other.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
const current = process.env.NODE_TLS_REJECT_UNAUTHORIZED;
