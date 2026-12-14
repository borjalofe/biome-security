// Pairing is by module text, so a script element created in one function pairs with an assignment in another.
function make() {
  document.createElement("script");
}
function use() {
  unrelated.src = payload;
}
