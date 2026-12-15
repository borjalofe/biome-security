// Boundary fixture: the loopback range, a hostname that starts with an address, an invalid octet,
// a template literal and an object key stay silent; an uppercase scheme and a bare address report.
const a = "http://127.4.5.6/x";
const b = "https://10.0.0.5.example.com/x";
const c = "http://999.1.1.1";
const d = `http://10.0.0.5/api`;
const e = { "http://10.0.0.5/x": 1 };
const f = "HTTP://10.0.0.5/x";
const g = "http://10.0.0.5";
