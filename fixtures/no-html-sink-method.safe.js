// S4 negative rows: none of these may be reported.
const el = document.getElementById("app");
const payload = readInput();
document.write("<p>static</p>");
el.insertAdjacentHTML("beforeend", "<b>x</b>");
el.insertAdjacentText("beforeend", payload);
