// Safe cases for noUnsafeTlsOption.
// Every line below keeps certificate validation on, reads the process switch,
// or shapes the code so the rule stays silent.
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
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "1";
process.env.NODE_TLS_REJECT_UNAUTHORIZED = false;
const current = process.env.NODE_TLS_REJECT_UNAUTHORIZED;
