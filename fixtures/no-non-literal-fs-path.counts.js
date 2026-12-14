// One diagnostic per call: a plain call, a chained result and a call inside an argument.
const fs = require("fs");
fs.readFile(payload, cb);
fs.readFile(payload, cb).then(x);
foo(fs.readFile(payload, cb));
