// Positive cases for noDocumentDomain.
// Every assignment whose text names document.domain reports once, and every bare read reports.
document.domain = "example.com";
document.domain = document.domain;
const d = document.domain;
document.domain += ".shared";
obj.document.domain = 1;
foo(document.domain);
x = `document.domain`;
const t = `${document.domain}`;
