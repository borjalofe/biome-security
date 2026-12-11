// Two jobs for the same rule: the positive fixture reports exactly its non-literal command lines
// and exits 1 under `--error-on-warnings`, and the safe fixture reports nothing and exits 0. Both
// fixtures reproduce the acceptance table of issue #17, one row per line.
export const jobs = [
  {
    name: "noChildProcessNonliteral positive fixture",
    ruleFile: "rules/no-child-process-nonliteral.grit",
    fixture: "fixtures/no-child-process-nonliteral.js",
    expectedLines: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
    expectExit: 1,
  },
  {
    name: "noChildProcessNonliteral safe fixture",
    ruleFile: "rules/no-child-process-nonliteral.grit",
    fixture: "fixtures/no-child-process-nonliteral.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
];
