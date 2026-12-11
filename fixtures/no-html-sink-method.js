// Positive rows, one per line, in the order the acceptance table of issue #43 lists them.
const el = document.getElementById("app");
const { payload, other } = readInput();
document.write(payload);
document.writeln(payload);
el.insertAdjacentHTML("beforeend", payload);
el.insertAdjacentHTML("beforeend", `x${payload}`);
document.write("<p>", payload);
document.writeln("<p>", payload);
document.write(payload, other);
document.write(`x${payload}`);
document.write(42);
