// Two jobs for the same rule: the positive fixture reports exactly its weak-algorithm lines and
// exits 1 under `--error-on-warnings`, and the safe fixture reports nothing and exits 0. Every
// positive row of the Cases table in docs/rules/no-weak-crypto.md has a line here, so the two move
// together.
export const jobs = [
  {
    name: "noWeakCrypto positive fixture",
    ruleFile: "rules/no-weak-crypto.grit",
    fixture: "fixtures/no-weak-crypto.js",
    expectedLines: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
    expectExit: 1,
  },
  {
    name: "noWeakCrypto safe fixture",
    ruleFile: "rules/no-weak-crypto.grit",
    fixture: "fixtures/no-weak-crypto.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
];
