// Two jobs for the same rule: the positive fixture reports exactly its disabled-verification
// lines and exits 1 under `--error-on-warnings`, and the safe fixture reports nothing and exits
// 0. Each expected line is one measured row of the Cases table in
// docs/rules/no-unsafe-tls-option.md, so the two move together.
export const jobs = [
  {
    name: "noUnsafeTlsOption positive fixture",
    ruleFile: "rules/no-unsafe-tls-option.grit",
    fixture: "fixtures/no-unsafe-tls-option.js",
    expectedLines: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    expectExit: 1,
  },
  {
    name: "noUnsafeTlsOption safe fixture",
    ruleFile: "rules/no-unsafe-tls-option.grit",
    fixture: "fixtures/no-unsafe-tls-option.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
];
