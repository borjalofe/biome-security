// Positive cases for noUnsafeTlsOption.
// Each line below turns TLS certificate validation off, either for a single
// connection or for every connection in the process.
const https = require("https");

https.request(url, { rejectUnauthorized: false });
new https.Agent({ rejectUnauthorized: false });
const options = { rejectUnauthorized: false };
const agent = new https.Agent({ keepAlive: true, rejectUnauthorized: false });
connect(url, { rejectUnauthorized: false });
const quoted = { "rejectUnauthorized": false };
const singleQuoted = { 'rejectUnauthorized': false };
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
process.env.NODE_TLS_REJECT_UNAUTHORIZED = 0;
