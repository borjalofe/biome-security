// Positive cases for noBufferAllocUnsafe.
// Each line asks for a buffer whose memory is not zeroed.
const buf = Buffer.allocUnsafe(1024);
const small = Buffer.allocUnsafeSlow(64);
const { allocUnsafe } = Buffer;
const chunk = allocUnsafe(16);
