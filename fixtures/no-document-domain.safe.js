// Cases that must stay silent for noDocumentDomain.
// Cookie and hostname are different properties, a longer name is not a match,
// and a read through a second receiver segment is not the bare member.
document.cookie = "token=1";
location.hostname = "example.com";
mydocument.domain = 1;
x = "document.domain";
self.document.domain;
other.domain = "example.com";
window.document.domain;
const { domain } = document;
const dd = document["domain"];
x = prefix + "document.domain";
