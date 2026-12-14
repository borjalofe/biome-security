// Three jobs: the positive fixture pins that an assignment naming document.domain reports once even
// when the property appears on both sides, and the safe fixture pins the silences. Every row of the
// Cases table in docs/rules/no-document-domain.md has a line in one of these files.
export const jobs = [
  {
    name: "noDocumentDomain positive fixture",
    ruleFile: "rules/no-document-domain.grit",
    fixture: "fixtures/no-document-domain.js",
    expectedLines: [3, 4, 5, 6, 7, 8, 9, 10],
    expectExit: 1,
  },
  {
    name: "noDocumentDomain safe fixture",
    ruleFile: "rules/no-document-domain.grit",
    fixture: "fixtures/no-document-domain.safe.js",
    expectedLines: [],
    expectExit: 0,
  },
  {
    name: "noDocumentDomain TypeScript fixture",
    ruleFile: "rules/no-document-domain.grit",
    fixture: "fixtures/no-document-domain.ts",
    expectedLines: [2, 3],
    expectExit: 1,
  },
];
