// Two jobs for the same rule: the positive fixture reports exactly its wildcard-origin lines and
// exits 1 under `--error-on-warnings`, and the safe fixture reports nothing and exits 0. Every
// positive row of the Cases table in docs/rules/no-permissive-cors.md has a line here, so the two
// move together.
export const jobs = [
  {
    name: "noPermissiveCors positive fixture",
    ruleFile: "rules/no-permissive-cors.grit",
    fixture: "fixtures/no-permissive-cors.js",
    expectedLines: [6, 7, 8, 9, 10, 11, 12, 13, 14],
    expectExit: 1,
  },
  {
    name: "noPermissiveCors safe fixture",
    ruleFile: "rules/no-permissive-cors.grit",
    fixture: "fixtures/no-permissive-cors.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
];
