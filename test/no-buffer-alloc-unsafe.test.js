// Two jobs for the same rule: the positive fixture reports exactly the unzeroed allocations and
// exits 1 under `--error-on-warnings`, and the safe fixture reports nothing and exits 0. Every
// positive row of the Cases table in docs/rules/no-buffer-alloc-unsafe.md has a line here, so the
// two move together.
export const jobs = [
  {
    name: "noBufferAllocUnsafe positive fixture",
    ruleFile: "rules/no-buffer-alloc-unsafe.grit",
    fixture: "fixtures/no-buffer-alloc-unsafe.js",
    expectedLines: [3, 4, 6],
    expectExit: 1,
  },
  {
    name: "noBufferAllocUnsafe argument-list boundaries",
    ruleFile: "rules/no-buffer-alloc-unsafe.grit",
    fixture: "fixtures/no-buffer-alloc-unsafe.boundary.js",
    expectedLines: [3, 4],
    expectExit: 1,
  },
  {
    name: "noBufferAllocUnsafe safe fixture",
    ruleFile: "rules/no-buffer-alloc-unsafe.grit",
    fixture: "fixtures/no-buffer-alloc-unsafe.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
];
