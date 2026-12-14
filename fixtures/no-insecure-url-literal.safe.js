// Cases that must stay silent for noInsecureUrlLiteral.
// Another scheme, the loopback hosts and a template with a substitution stay silent.
const a = "https://api.example.com/v1";
const b = "http://localhost:3000/dev";
const c = "http://127.0.0.1:8080";
const d = "http://[::1]:8080/";
const e = "http://localhost";
const f = "ftp://localhost/x";
const g = `http://api.example.com/${p}`;
const h = "ws://api.example.com/socket";
