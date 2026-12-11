// Negative rows: none of these may be reported, one per line, per the table of issue #43.
const el = document.getElementById("app");
const payload = readInput();
const doc = document;
document.write("<p>static</p>");
el.insertAdjacentHTML("beforeend", "<b>x</b>");
el.insertAdjacentText("beforeend", payload);
document.write();
document.write("<p>", "<b>");
document.write(`<p>static</p>`);
el.insertAdjacentHTML("beforeend");
doc.write(payload);
window.document.write(payload);
document["write"](payload);
