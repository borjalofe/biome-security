// Positive cases for noNonLiteralFsPath.
// Every listed method on a non-literal path reports once, and a bare binding reports when
// the module requires fs.
const fs = require("fs");
fs.readFile(req.query.file, cb);
fs.writeFile(`./out/${name}`, data, cb);
fs.unlink(payload, cb);
fs.readFileSync(target);
fs.createReadStream(input);
fs.rm(dirName, cb);
fs.readdir(base + "/x", cb);
fs.readFile(sanitize(payload), cb);
const { readFile } = require("fs");
readFile(payload, cb);
