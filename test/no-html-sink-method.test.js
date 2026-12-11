// Two jobs for the same rule: the positive fixture reports exactly its sink lines and exits 1 under
// `--error-on-warnings`, and the safe fixture reports nothing and exits 0. Both fixtures reproduce
// the acceptance table of issue #43, one row per line.
export const jobs = [
  {
    name: "noHtmlSinkMethod positive fixture",
    ruleFile: "rules/no-html-sink-method.grit",
    fixture: "fixtures/no-html-sink-method.js",
    expectedLines: [4, 5, 6, 7, 8, 9, 10, 11, 12],
    expectExit: 1,
  },
  {
    name: "noHtmlSinkMethod safe fixture",
    ruleFile: "rules/no-html-sink-method.grit",
    fixture: "fixtures/no-html-sink-method.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
];
