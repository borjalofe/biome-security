// Five jobs: the positive fixture pins the non-literal first argument and that a result used again
// reports once, and the safe fixture pins the silences. Every row of the Cases table in
// docs/rules/no-dynamic-regexp.md has a line in one of these files.
export const jobs = [
  {
    name: "noDynamicRegexp positive fixture",
    ruleFile: "rules/no-dynamic-regexp.grit",
    fixture: "fixtures/no-dynamic-regexp.js",
    expectedLines: [3, 4, 5, 6, 7, 8, 9],
    expectExit: 1,
  },
  {
    name: "noDynamicRegexp safe fixture",
    ruleFile: "rules/no-dynamic-regexp.grit",
    fixture: "fixtures/no-dynamic-regexp.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noDynamicRegexp extras fixture",
    ruleFile: "rules/no-dynamic-regexp.grit",
    fixture: "fixtures/no-dynamic-regexp.extras.js",
    expectedLines: [3, 4, 5, 6, 7, 8],
    expectExit: 1,
  },
  {
    name: "noDynamicRegexp silences fixture",
    ruleFile: "rules/no-dynamic-regexp.grit",
    fixture: "fixtures/no-dynamic-regexp.silences.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noDynamicRegexp TypeScript fixture",
    ruleFile: "rules/no-dynamic-regexp.grit",
    fixture: "fixtures/no-dynamic-regexp.ts",
    expectedLines: [2],
    expectExit: 1,
  },
];
