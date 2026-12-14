// Cases that must stay silent for noNonLiteralFsPath.
// A quoted literal, a path.join shape, a literal first argument with a variable later,
// a method outside the list, and a bare call in a module that never requires fs.
fs.readFile("./package.json", cb);
fs.readFile(path.join(__dirname, "a.txt"), cb);
fs.writeFile("./out.txt", payload, cb);
fs.open(payload, cb);
fs.copyFile(payload, "./dst", cb);
readFile(payload, cb);
readFile("./package.json", cb);
