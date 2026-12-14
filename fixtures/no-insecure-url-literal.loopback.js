// The exception is exactly three host names, so neighbours and near misses report.
const a = "http://localhost/x";
const b = "http://localhost:8080/x";
const c = "http://localhost/p";
const d = "http://user@localhost/x";
const e = "http://127.0.0.1/x";
const f = "http://[::1]/x";
const g = "http://127.0.0.2/x";
const h = "http://0.0.0.0:8080/x";
const i = "http://LOCALHOST:3000/x";
const j = "http://localhost.evil.com/x";
