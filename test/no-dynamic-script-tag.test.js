// Three jobs: the positive fixture reports the non-literal sources in a file that creates a script
// element, the safe fixture pins what stays silent when no script element is created, and the
// third pins a created script element whose only source is a literal. Every row of the Cases table
// in docs/rules/no-dynamic-script-tag.md has a line in one of these files.
export const jobs = [
  {
    name: "noDynamicScriptTag positive fixture",
    ruleFile: "rules/no-dynamic-script-tag.grit",
    fixture: "fixtures/no-dynamic-script-tag.js",
    expectedLines: [5, 6, 7, 8, 9, 10, 11],
    expectExit: 1,
  },
  {
    name: "noDynamicScriptTag safe fixture",
    ruleFile: "rules/no-dynamic-script-tag.grit",
    fixture: "fixtures/no-dynamic-script-tag.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noDynamicScriptTag created element with a literal source",
    ruleFile: "rules/no-dynamic-script-tag.grit",
    fixture: "fixtures/no-dynamic-script-tag.create.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noDynamicScriptTag TypeScript fixture",
    ruleFile: "rules/no-dynamic-script-tag.grit",
    fixture: "fixtures/no-dynamic-script-tag.ts",
    expectedLines: [3, 4],
    expectExit: 1,
  },
  {
    name: "noDynamicScriptTag chains and computed members",
    ruleFile: "rules/no-dynamic-script-tag.grit",
    fixture: "fixtures/no-dynamic-script-tag.chains.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noDynamicScriptTag compound assignment",
    ruleFile: "rules/no-dynamic-script-tag.grit",
    fixture: "fixtures/no-dynamic-script-tag.compound.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noDynamicScriptTag pairing across functions",
    ruleFile: "rules/no-dynamic-script-tag.grit",
    fixture: "fixtures/no-dynamic-script-tag.otherfn.js",
    expectedLines: [6],
    expectExit: 1,
  },
];
