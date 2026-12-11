// Two jobs for the same rule: the positive fixture reports exactly its PRNG lines and exits 1
// under `--error-on-warnings`, and the safe fixture reports nothing and exits 0. Both fixtures
// reproduce the acceptance table of issue #18, one row per line.
export const jobs = [
  {
    name: "noCryptoPrng positive fixture",
    ruleFile: "rules/no-crypto-prng.grit",
    fixture: "fixtures/no-crypto-prng.js",
    expectedLines: [6, 7, 8, 9, 10, 11, 12],
    expectExit: 1,
  },
  {
    name: "noCryptoPrng safe fixture",
    ruleFile: "rules/no-crypto-prng.grit",
    fixture: "fixtures/no-crypto-prng.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
];
