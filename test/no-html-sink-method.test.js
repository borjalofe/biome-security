// S4 and S5: the positive fixture reports exactly its four sink lines and exits 1 under
// `--error-on-warnings`; the safe fixture reports nothing and exits 0.
export const jobs = [
  {
    name: "noHtmlSinkMethod positive fixture",
    ruleFile: "rules/no-html-sink-method.grit",
    fixture: "fixtures/no-html-sink-method.js",
    expectedLines: [4, 5, 6, 7],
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
