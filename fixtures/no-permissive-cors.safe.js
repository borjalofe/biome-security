// Safe cases for noPermissiveCors.
// These are the lines the rule leaves alone, which is not the same as safe code:
// the origin can arrive from configuration, or be spelled in a way the rule does not read.
const cors = require("cors");
const res = response();

app.use(cors({ origin: "https://app.example.com" }));
app.use(cors(config));
cors({ methods: ["GET"] });
cors({ origin: ["*"] });
cors({ origin: `*` });
setupCors({ origin: "*" });
res.setHeader("Access-Control-Allow-Origin", origin);
res.setHeader("Access-Control-Allow-Credentials", "true");
res.setHeader("X-Frame-Options", "*");
res.setHeader("Access-Control-Allow-Origin", "*" === allowed ? "*" : allowed);
cors({ origin: () => true });
res.setHeader("Access-Control-Allow-Origin", base.concat("*"));
app.server.res.setHeader("Access-Control-Allow-Origin", "*");
require("cors")({ origin: "*" });
