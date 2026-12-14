// Positive cases for noInsecureUrlLiteral.
// A plaintext or ftp URL literal whose host is not loopback reports, with or without a path.
const a = "http://api.example.com/v1";
fetch("http://internal.corp/token");
const b = 'ftp://files.example.com/x.txt';
const c = "http://user:pass@api.example.com/v1";
const d = "http://localhostish.example.com/x";
const e = "http://example.com";
