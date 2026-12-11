// Two jobs for the same rule: the positive fixture reports exactly its computed-key write lines and
// exits 1 under `--error-on-warnings`, and the safe fixture reports nothing and exits 0. Both
// fixtures reproduce the acceptance table of issue #19, one row per line.
export const jobs = [
  {
    name: "noObjectInjection positive fixture",
    ruleFile: "rules/no-object-injection.grit",
    fixture: "fixtures/no-object-injection.js",
    expectedLines: [4, 5, 6, 7, 8, 9, 10, 11, 12],
    expectExit: 1,
  },
  {
    name: "noObjectInjection safe fixture",
    ruleFile: "rules/no-object-injection.grit",
    fixture: "fixtures/no-object-injection.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
];
