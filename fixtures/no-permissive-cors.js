// Positive cases for noPermissiveCors.
// Each line hands a wildcard origin to a CORS layer or to a response header.
const cors = require("cors");
const res = response();

app.use(cors({ origin: "*", credentials: true }));
app.use(cors({ origin: true }));
res.setHeader("Access-Control-Allow-Origin", "*");
res.setHeader("access-control-allow-origin", "*");
other.setHeader("Access-Control-Allow-Origin", "*");
res.setHeader('Access-Control-Allow-Origin', '*');
app.use(cors({ "origin": "*" }));
app.use(cors({ origin: '*' }));
foo.cors({ origin: "*" });
