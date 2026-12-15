// Octet maxima report; the top of the loopback range, an uppercase loopback scheme, an
// out-of-range octet, an IPv6 literal and addresses assembled at runtime stay silent.
const a = "http://255.255.255.255/";
const b = "https://128.0.0.1";
const c = "http://127.255.255.255/x";
const d = "HTTP://127.0.0.1/x";
const e = "http://256.1.1.1";
const f = "http://[2001:db8::1]/x";
const g = `http://${ip}/api`;
const h = "http://" + ip;
