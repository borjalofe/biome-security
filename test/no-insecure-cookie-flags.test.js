// Two jobs for the same rule: the positive fixture reports exactly its insecure-flag lines and
// exits 1 under `--error-on-warnings`, and the safe fixture reports nothing and exits 0. Every
// positive row of the Cases table in docs/rules/no-insecure-cookie-flags.md has a line here, so the
// two move together.
export const jobs = [
  {
    name: "noInsecureCookieFlags positive fixture",
    ruleFile: "rules/no-insecure-cookie-flags.grit",
    fixture: "fixtures/no-insecure-cookie-flags.js",
    expectedLines: [3, 4, 5, 6, 7, 8, 12, 13],
    expectExit: 1,
  },
  {
    name: "noInsecureCookieFlags safe fixture",
    ruleFile: "rules/no-insecure-cookie-flags.grit",
    fixture: "fixtures/no-insecure-cookie-flags.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noInsecureCookieFlags boundary fixture",
    ruleFile: "rules/no-insecure-cookie-flags.grit",
    fixture: "fixtures/no-insecure-cookie-flags.boundary.js",
    expectedLines: [5, 6, 10, 11, 14],
    expectExit: 1,
  },
  {
    name: "noInsecureCookieFlags TypeScript fixture",
    ruleFile: "rules/no-insecure-cookie-flags.grit",
    fixture: "fixtures/no-insecure-cookie-flags.ts",
    expectedLines: [2],
    expectExit: 1,
  },
];
