// A chained comparison reports once through its inner node; the docs name the shape.
export function chained(token, expected, value, x, y) {
  if (token === expected === value) return false;
  if (x === y === token) return false;
  return true;
}
