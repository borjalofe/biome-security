// Two jobs for the same rule: the positive fixture reports exactly its non-literal redirect targets
// and exits 1 under `--error-on-warnings`, and the safe fixture reports nothing and exits 0. Every
// positive row of the Cases table in docs/rules/no-open-redirect.md has a line here, so the two move
// together.
export const jobs = [
  {
    name: "noOpenRedirect positive fixture",
    ruleFile: "rules/no-open-redirect.grit",
    fixture: "fixtures/no-open-redirect.js",
    expectedLines: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23],
    expectExit: 1,
  },
  {
    name: "noOpenRedirect safe fixture",
    ruleFile: "rules/no-open-redirect.grit",
    fixture: "fixtures/no-open-redirect.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
];
