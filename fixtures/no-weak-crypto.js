// Positive cases for noWeakCrypto.
// Each line names a weak algorithm in a hashing, signing or cipher call.
const crypto = require("node:crypto");

crypto.createHash("md5");
crypto.createHash('sha1');
crypto.createCipheriv("des-cbc", key, iv);
crypto.createHash("rc4");
crypto.createHmac("md4", key);
crypto.createCipheriv("des-ede3-cbc", key, iv);
crypto.createCipheriv("rc2", key, iv);
crypto.createSign("sha1");
alias.createHash("MD5");
createHash("sha1");
crypto.createHmac("sha1", key);
crypto.createCipheriv("aes-256-gcm", key, "md5");
