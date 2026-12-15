// Shapes that stay silent, and the bypasses named in docs/rules/no-timing-unsafe-compare.md.
export function handler(name, a, b, value, crypto) {
  if (crypto.timingSafeEqual(a, b)) return true;
  if (name === "admin") return false;
  if (a !== b) return false;
  if (value == null) return false;
  const limit = 10;
  if (limit < 20) return true;
  if (limit > 20) return false;
  if (limit <= 20) return true;
  if (limit >= 20) return false;
  return compare(a, b);
}
