// Safe cases for noWeakCrypto.
// These are the lines the rule leaves alone, which is not the same as secure code:
// the algorithm can arrive from configuration, or be spelled in a way the rule does not read.
const crypto = require("node:crypto");

crypto.createHash("sha256");
crypto.createHash("sha3-256");
crypto.createHash("sha512");
crypto.createHash("sha1sum");
crypto.createHmac("sha384", key);
crypto.createCipheriv("aes-256-gcm", key, iv);
crypto.createCipheriv("aes-128-cbc", key, iv);
crypto.createHash(algorithm);
crypto.createSign("RSA-SHA1");
crypto.createHash();
helper("md5");
crypto.createHashx("md5");
const options = { algorithm: "md5" };
const digest = "md5";
crypto.createCipheriv("aes-256-gcm", key, "destroyer");
crypto.createCipheriv("des3", key, iv);
ns.mod.createHash("md5");
require("node:crypto").createHash("md5");
crypto.pbkdf2Sync("pw", "salt", 1000, 32, "sha256");
