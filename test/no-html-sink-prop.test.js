// S4 and S5: the positive fixture reports exactly its six sink lines and exits 1 under
// `--error-on-warnings`; the safe fixture reports nothing and exits 0.
export const jobs = [
  {
    name: "noHtmlSinkProp positive fixture",
    ruleFile: "rules/no-html-sink-prop.grit",
    fixture: "fixtures/no-html-sink-prop.js",
    expectedLines: [4, 5, 6, 7, 8, 9],
    expectExit: 1,
  },
  {
    name: "noHtmlSinkProp safe fixture",
    ruleFile: "rules/no-html-sink-prop.grit",
    fixture: "fixtures/no-html-sink-prop.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
];
