// Positive cases for noDynamicScriptTag.
// Each line assigns a source the rule cannot prove is a literal, in a file that
// also creates a script element, so every non-literal source here is paired.
const s = document.createElement("script");
s.src = payload;
script.src = payload;
scriptEl.src = url;
img.src = payload;
script.src = "https://cdn/" + name;
script.src = getUrl();
s.src = `https://cdn/${name}.js`;
