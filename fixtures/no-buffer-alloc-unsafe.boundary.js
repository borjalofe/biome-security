// Argument-list boundaries for noBufferAllocUnsafe.
// The first branch matches any argument list, including none.
const none = Buffer.allocUnsafe();
const two = Buffer.allocUnsafe(1024, 0);
