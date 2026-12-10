// S4 negative rows: none of these may be reported.
const el = document.getElementById("app");
const payload = readInput();
el.innerHTML = "";
el.innerHTML = '<p>static</p>';
el.innerHTML = `static`;
el.textContent = payload;
