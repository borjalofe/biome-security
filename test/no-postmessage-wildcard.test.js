// Two jobs for the same rule: the positive fixture reports exactly its wildcard target-origin
// lines and exits 1 under `--error-on-warnings`, and the safe fixture reports nothing and exits
// 0. Both fixtures reproduce the acceptance table of issue #21, one row per line.
export const jobs = [
  {
    name: "noPostmessageWildcard positive fixture",
    ruleFile: "rules/no-postmessage-wildcard.grit",
    fixture: "fixtures/no-postmessage-wildcard.js",
    expectedLines: [8, 9, 10, 11, 12, 13, 14, 15, 16],
    expectExit: 1,
  },
  {
    name: "noPostmessageWildcard safe fixture",
    ruleFile: "rules/no-postmessage-wildcard.grit",
    fixture: "fixtures/no-postmessage-wildcard.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
];
