// Five jobs for the same rule: the positive fixture reports exactly its secret-named comparison
// lines, and the safe fixture reports nothing. Severity `info` never changes the exit code, not even
// under `--error-on-warnings`, so every job expects exit 0 (spec S3 over the Acceptance clause, S14).
// Every positive row of the Cases table in docs/rules/no-timing-unsafe-compare.md has a line here.
export const jobs = [
  {
    name: "noTimingUnsafeCompare positive fixture",
    ruleFile: "rules/no-timing-unsafe-compare.grit",
    fixture: "fixtures/no-timing-unsafe-compare.js",
    expectedLines: [3, 4, 5, 6, 7, 8, 9, 10, 11],
    expectExit: 0,
  },
  {
    name: "noTimingUnsafeCompare safe fixture",
    ruleFile: "rules/no-timing-unsafe-compare.grit",
    fixture: "fixtures/no-timing-unsafe-compare.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noTimingUnsafeCompare boundary fixture",
    ruleFile: "rules/no-timing-unsafe-compare.grit",
    fixture: "fixtures/no-timing-unsafe-compare.boundary.js",
    expectedLines: [3, 5, 6, 7, 8, 10],
    expectExit: 0,
  },
  {
    name: "noTimingUnsafeCompare TypeScript fixture",
    ruleFile: "rules/no-timing-unsafe-compare.grit",
    fixture: "fixtures/no-timing-unsafe-compare.ts",
    expectedLines: [2],
    expectExit: 0,
  },
  {
    name: "noTimingUnsafeCompare chained fixture",
    ruleFile: "rules/no-timing-unsafe-compare.grit",
    fixture: "fixtures/no-timing-unsafe-compare.chain.js",
    expectedLines: [3],
    expectExit: 0,
  },
];
