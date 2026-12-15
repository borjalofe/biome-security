// Boundary shapes: what the name regex reaches, and what stays below it.
export function handler(token, expected, stored, session, value) {
  if (session.hash === expected) return false;
  if (token === "x=1") return false;
  if (token === expected && value === stored) return false;
  if (value === "token") return false;
  if (token.length === 32) return false;
  if (tokens === expected) return false;
  const macAddress = value;
  if (expected === token) return false;
}
