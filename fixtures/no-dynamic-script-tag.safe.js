// Cases that must stay silent for noDynamicScriptTag.
// A literal source, a name that does not say script, and a file with no script element.
el.src = `https://cdn/${name}.js`;
s.src = "/static/app.js";
img.src = payload;
script.src = "/static/app.js";
scriptEl.src = "/static/app.js";
script.src = `https://cdn/app.js`;
document.body.src = payload;
