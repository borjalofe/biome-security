// Cases for noPostmessageWildcard: postMessage called with the wildcard target origin, which
// hands the payload to any origin that owns the frame. Every non-comment line that calls
// postMessage is a positive case and must be reported exactly once.
const payload = getPayload();
const frame = document.getElementById("viewer");
const port = getPort();
const channel = new MessageChannel();
window.postMessage(payload, "*");
parent.postMessage(payload, '*');
frame.contentWindow.postMessage(payload, "*");
window.top.postMessage(payload, "*");
globalThis.postMessage(payload, "*");
self.postMessage(payload, "*");
port.postMessage(payload, "*");
channel.port1.postMessage(payload, "*");
window.postMessage(payload, "*", [buffer]);
