// Negative rows: none of these may be reported, one per line, per the table of issue #17.
// The last two rows are documented limits, not oversights: `<object>.exec` is also
// RegExp.prototype.exec, so the rule reports `exec` only on the child_process receiver.
const { exec, spawn, execFile } = require("child_process");
exec("ls -la");
spawn("node", ["script.js"]);
execFile("/usr/bin/git", ["status"]);
exec(`ls -la`);
exec();
pattern.exec(input);
const cp = require("child_process");
cp.exec(payload);
