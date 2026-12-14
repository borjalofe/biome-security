// Boundary cases for noVmRunInThisContext that stay silent.
// A space before the paren, a unary first argument, optional chaining, a computed method,
// a string that spells the call and a comment that spells the call.
vm.runInThisContext (payload);
vm.runInThisContext(-offset);
vm?.runInThisContext(payload);
vm["Script"](payload);
const s = "vm.runInThisContext(payload);";
// vm.runInThisContext(payload);
