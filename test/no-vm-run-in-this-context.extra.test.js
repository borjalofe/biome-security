// Boundary jobs for noVmRunInThisContext added after the review advisory: the shapes that stay
// silent and the shapes that report once. Every row added to the Cases table has a line here.
export const jobs = [
  {
    name: "noVmRunInThisContext boundary fixture",
    ruleFile: "rules/no-vm-run-in-this-context.grit",
    fixture: "fixtures/no-vm-run-in-this-context.boundary.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noVmRunInThisContext call shapes fixture",
    ruleFile: "rules/no-vm-run-in-this-context.grit",
    fixture: "fixtures/no-vm-run-in-this-context.calls.js",
    expectedLines: [3, 6, 7],
    expectExit: 1,
  },
];
