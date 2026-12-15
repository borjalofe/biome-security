// Safe fixture: loopback, hostnames, IPv6, a bare address, another scheme, and an address inside prose.
const a = "http://127.0.0.1:3000";
const b = "https://api.example.com";
const c = "http://localhost:3000/api";
const d = "https://[::1]/health";
const e = "10.0.0.5";
const f = "ftp://10.0.0.5";
const g = "see http://10.0.0.5";
