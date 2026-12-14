// Six jobs: the positive fixture pins the seven listed methods, a destructured binding and a
// sanitizer call, the safe fixture pins the silences, and the alias fixture pins that a renamed
// binding stays silent inside a module that requires fs. Every row of the Cases table in
// docs/rules/no-non-literal-fs-path.md has a line in one of these files.
export const jobs = [
  {
    name: "noNonLiteralFsPath positive fixture",
    ruleFile: "rules/no-non-literal-fs-path.grit",
    fixture: "fixtures/no-non-literal-fs-path.js",
    expectedLines: [5, 6, 7, 8, 9, 10, 11, 12, 14],
    expectExit: 1,
  },
  {
    name: "noNonLiteralFsPath safe fixture",
    ruleFile: "rules/no-non-literal-fs-path.grit",
    fixture: "fixtures/no-non-literal-fs-path.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noNonLiteralFsPath alias fixture",
    ruleFile: "rules/no-non-literal-fs-path.grit",
    fixture: "fixtures/no-non-literal-fs-path.alias.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noNonLiteralFsPath bypass fixture",
    ruleFile: "rules/no-non-literal-fs-path.grit",
    fixture: "fixtures/no-non-literal-fs-path.bypasses.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noNonLiteralFsPath fs/promises fixture",
    ruleFile: "rules/no-non-literal-fs-path.grit",
    fixture: "fixtures/no-non-literal-fs-path.promises.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noNonLiteralFsPath counts fixture",
    ruleFile: "rules/no-non-literal-fs-path.grit",
    fixture: "fixtures/no-non-literal-fs-path.counts.js",
    expectedLines: [3, 4, 5],
    expectExit: 1,
  },
];
