// Six jobs: the positive fixture pins the http and ftp literals whose host is not loopback, the
// safe fixture pins the https shape, the loopback names and the template, the boundary fixture pins
// the loopback shapes that still report, the loopback fixture pins the three-name exception against
// its neighbours and near misses, the claims fixture pins the silences the page names, and the
// TypeScript fixture pins that the rule reads syntax only. Severity is info, so every job exits 0
// even with --error-on-warnings.
// Every row of the Cases table in docs/rules/no-insecure-url-literal.md has a line in one of these files.
export const jobs = [
  {
    name: "noInsecureUrlLiteral positive fixture",
    ruleFile: "rules/no-insecure-url-literal.grit",
    fixture: "fixtures/no-insecure-url-literal.js",
    expectedLines: [3, 4, 5, 6, 7, 8],
    expectExit: 0,
  },
  {
    name: "noInsecureUrlLiteral safe fixture",
    ruleFile: "rules/no-insecure-url-literal.grit",
    fixture: "fixtures/no-insecure-url-literal.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noInsecureUrlLiteral boundary fixture",
    ruleFile: "rules/no-insecure-url-literal.grit",
    fixture: "fixtures/no-insecure-url-literal.boundary.js",
    expectedLines: [2, 3],
    expectExit: 0,
  },
  {
    name: "noInsecureUrlLiteral loopback fixture",
    ruleFile: "rules/no-insecure-url-literal.grit",
    fixture: "fixtures/no-insecure-url-literal.loopback.js",
    expectedLines: [8, 9, 10, 11],
    expectExit: 0,
  },
  {
    name: "noInsecureUrlLiteral claims fixture",
    ruleFile: "rules/no-insecure-url-literal.grit",
    fixture: "fixtures/no-insecure-url-literal.claims.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noInsecureUrlLiteral TypeScript fixture",
    ruleFile: "rules/no-insecure-url-literal.grit",
    fixture: "fixtures/no-insecure-url-literal.ts",
    expectedLines: [2],
    expectExit: 0,
  },
];
