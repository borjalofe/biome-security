// Cases that must stay silent for noBufferAllocUnsafe.
// Zeroed allocation, copying existing data, the member without a call, and a receiver that is not Buffer.
const zeroed = Buffer.alloc(1024);
const copy = Buffer.from(payload);
const legacy = new Buffer(1024);
const member = Buffer.allocUnsafeSlow;
const other = buf.allocUnsafe(16);
const namespaced = ns.Buffer.allocUnsafe(16);
const similar = allocUnsafeOnce(16);
