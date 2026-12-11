// Negative rows: none of these may be reported, one per line, per the table of issue #16.
const { payload } = readInput();
import("./static.js");
import(`./static.js`);
import("./static.js", { with: { type: "json" } });
require("./static.js");
require(payload);
