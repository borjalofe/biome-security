// Extra positive shapes for noVmRunInThisContext.
// A multiline call, a call that is an argument to another call, and a raw template source.
vm.runInThisContext(
  payload
);
foo(vm.runInThisContext(payload));
vm.runInThisContext(String.raw`a${b}`);
