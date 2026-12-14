// Five jobs: the positive fixture pins the three markup sinks on a $() chain, the safe fixture
// pins the methods and literals that stay silent, the boundary fixture pins the guard cost and
// the receiver boundaries, and the TypeScript fixture pins that the rule reads syntax only.
// Every row of the Cases table in docs/rules/no-html-method-call.md has a line in one of these files.
export const jobs = [
  {
    name: "noHtmlMethodCall positive fixture",
    ruleFile: "rules/no-html-method-call.grit",
    fixture: "fixtures/no-html-method-call.js",
    expectedLines: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    expectExit: 1,
  },
  {
    name: "noHtmlMethodCall safe fixture",
    ruleFile: "rules/no-html-method-call.grit",
    fixture: "fixtures/no-html-method-call.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noHtmlMethodCall claims fixture",
    ruleFile: "rules/no-html-method-call.grit",
    fixture: "fixtures/no-html-method-call.claims.js",
    expectedLines: [6],
    expectExit: 1,
  },
  {
    name: "noHtmlMethodCall boundary fixture",
    ruleFile: "rules/no-html-method-call.grit",
    fixture: "fixtures/no-html-method-call.boundary.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noHtmlMethodCall TypeScript fixture",
    ruleFile: "rules/no-html-method-call.grit",
    fixture: "fixtures/no-html-method-call.ts",
    expectedLines: [3, 4],
    expectExit: 1,
  },
];
