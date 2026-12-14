// Two jobs for the same rule: the positive fixture reports exactly the non-literal sources and
// exits 1 under `--error-on-warnings`, and the safe fixture reports nothing and exits 0. Every
// positive row of the Cases table in docs/rules/no-vm-run-in-this-context.md has a line here, so
// the two move together.
export const jobs = [
  {
    name: "noVmRunInThisContext positive fixture",
    ruleFile: "rules/no-vm-run-in-this-context.grit",
    fixture: "fixtures/no-vm-run-in-this-context.js",
    expectedLines: [3, 4, 5, 6, 7, 8, 9, 10],
    expectExit: 1,
  },
  {
    name: "noVmRunInThisContext safe fixture",
    ruleFile: "rules/no-vm-run-in-this-context.grit",
    fixture: "fixtures/no-vm-run-in-this-context.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
];
