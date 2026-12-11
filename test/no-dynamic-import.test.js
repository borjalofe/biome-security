// Two jobs for the same rule: the positive fixture reports exactly its dynamic specifier lines and
// exits 1 under `--error-on-warnings`, and the safe fixture reports nothing and exits 0. Both
// fixtures reproduce the acceptance table of issue #16, one row per line.
export const jobs = [
  {
    name: "noDynamicImport positive fixture",
    ruleFile: "rules/no-dynamic-import.grit",
    fixture: "fixtures/no-dynamic-import.js",
    expectedLines: [4, 5, 6, 7, 8, 9],
    expectExit: 1,
  },
  {
    name: "noDynamicImport safe fixture",
    ruleFile: "rules/no-dynamic-import.grit",
    fixture: "fixtures/no-dynamic-import.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
];
