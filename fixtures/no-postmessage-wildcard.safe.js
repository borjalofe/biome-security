// Cases for noPostmessageWildcard that must stay silent: an exact origin, a runtime origin, a
// single-argument call, a transfer list, a bare callee, a computed key and a template origin.
const payload = getPayload();
const origin = request.query.origin;
const worker = getWorker();
window.postMessage(payload, "https://app.example.com");
window.postMessage(payload, origin);
window.postMessage(payload);
worker.postMessage(payload, [buffer]);
const send = window.postMessage;
send(payload, "*");
window["postMessage"](payload, "*");
postMessage(payload, "*");
window.postMessage("*", origin);
window.postMessage(payload, dynamicOrigin());
window.parent.postMessage(payload, `https://${host}`);
