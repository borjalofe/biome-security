// A renamed destructured binding stays silent even though the module requires fs:
// the bare branch matches the plain method names only.
const { readFile: rf } = require("fs");
rf(payload, cb);
