// Every line here reports: one comparison whose operand name reads like a secret.
export function verify(token, expected, receivedSignature, stored, password, secret, hash, mac) {
  if (token === expected) return false;
  if (receivedSignature == stored) return false;
  if (password !== stored) return false;
  if (secret != expected) return false;
  if (hash === expected) return false;
  if (mac == stored) return false;
  if (stored === token) return false;
  if (expected !== hmac) return false;
  const ok = password === expected;
  return ok;
}
