// Four jobs: the positive fixture pins Math.random() feeding a target whose name carries one of the
// security words, the safe fixture pins Math.random() outside such a target and a security-named
// target fed by crypto, the boundary fixture pins the cost of the name heuristic, and the
// TypeScript fixture pins that the rule reads syntax only with a type annotation on the target.
// Severity is info, so every job exits 0 even with --error-on-warnings.
// Every row of the Cases table in docs/rules/no-weak-random-in-security-context.md has a line in one
// of these files.
export const jobs = [
  {
    name: "noWeakRandomInSecurityContext positive fixture",
    ruleFile: "rules/no-weak-random-in-security-context.grit",
    fixture: "fixtures/no-weak-random-in-security-context.js",
    expectedLines: [2, 3, 5, 7, 8, 9, 10, 11, 12, 13, 16],
    expectExit: 0,
  },
  {
    name: "noWeakRandomInSecurityContext safe fixture",
    ruleFile: "rules/no-weak-random-in-security-context.grit",
    fixture: "fixtures/no-weak-random-in-security-context.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noWeakRandomInSecurityContext boundary fixture",
    ruleFile: "rules/no-weak-random-in-security-context.grit",
    fixture: "fixtures/no-weak-random-in-security-context.boundary.js",
    expectedLines: [2, 3, 4, 5],
    expectExit: 0,
  },
  {
    name: "noWeakRandomInSecurityContext TypeScript fixture",
    ruleFile: "rules/no-weak-random-in-security-context.grit",
    fixture: "fixtures/no-weak-random-in-security-context.ts",
    expectedLines: [2],
    expectExit: 0,
  },
];
