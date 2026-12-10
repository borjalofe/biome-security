// S4 positive rows, one per line, in the order the spec table lists them.
const el = document.getElementById("app");
const { payload } = readInput();
document.write(payload);
document.writeln(payload);
el.insertAdjacentHTML("beforeend", payload);
el.insertAdjacentHTML("beforeend", `x${payload}`);
