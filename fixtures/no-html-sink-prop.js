// S4 positive rows, one per line, in the order the spec table lists them.
const el = document.getElementById("app");
const { userInput, payload, markup, DOMPurify } = readInput();
el.innerHTML = userInput;
el.outerHTML = markup;
el.innerHTML = payload + "</div>";
el.innerHTML = `x${payload}`;
el.innerHTML = DOMPurify.sanitize(payload);
el['innerHTML'] = payload;
