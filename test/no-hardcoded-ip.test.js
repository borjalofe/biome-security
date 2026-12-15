// Three jobs for the same rule: the positive fixture reports exactly its literal-address lines,
// and the safe and boundary fixtures split the shapes the plugin cannot reach from the two
// boundary lines it does reach. Severity `info` never changes an exit code, not even under
// `--error-on-warnings`, so every job expects exit 0.
export const jobs = [
  {
    name: "noHardcodedIp positive fixture",
    ruleFile: "rules/no-hardcoded-ip.grit",
    fixture: "fixtures/no-hardcoded-ip.js",
    expectedLines: [2, 3, 4, 5, 6, 7],
    expectExit: 0,
  },
  {
    name: "noHardcodedIp safe fixture",
    ruleFile: "rules/no-hardcoded-ip.grit",
    fixture: "fixtures/no-hardcoded-ip.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noHardcodedIp boundary fixture",
    ruleFile: "rules/no-hardcoded-ip.grit",
    fixture: "fixtures/no-hardcoded-ip.boundary.js",
    expectedLines: [7, 8],
    expectExit: 0,
  },
];
