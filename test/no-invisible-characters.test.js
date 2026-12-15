// Three jobs for the same rule: the positive fixture reports exactly its invisible-character
// lines, and the safe and boundary fixtures report only the two boundary lines the plugin
// reaches. Severity `warn` is blocking only under `--error-on-warnings`, so the positive and
// boundary jobs expect exit 1 and the safe job expects exit 0.
// Comments are outside the scope: Biome 2.6.10 has no comment node for GritQL (spec S13).
export const jobs = [
  {
    name: "noInvisibleCharacters positive fixture",
    ruleFile: "rules/no-invisible-characters.grit",
    fixture: "fixtures/no-invisible-characters.js",
    expectedLines: [2, 3, 4, 5, 6, 7, 8],
    expectExit: 1,
  },
  {
    name: "noInvisibleCharacters safe fixture",
    ruleFile: "rules/no-invisible-characters.grit",
    fixture: "fixtures/no-invisible-characters.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noInvisibleCharacters boundary fixture",
    ruleFile: "rules/no-invisible-characters.grit",
    fixture: "fixtures/no-invisible-characters.boundary.js",
    expectedLines: [2, 6, 7],
    expectExit: 1,
  },
];
