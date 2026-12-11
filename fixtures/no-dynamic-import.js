// Positive rows, one per line, in the order the acceptance table of issue #16 lists them,
// followed by the shapes the issue's scope sentence names and the measured option form.
const { payload, name } = readInput();
import(payload);
import(`./mods/${name}.js`);
import("./a.js" + payload);
import(getName());
import(42);
import(payload, { with: { type: "json" } });
