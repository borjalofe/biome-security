// Cases that must stay silent for noVmRunInThisContext.
// A literal source, a missing source, another receiver and the non-new form of Script.
vm.runInThisContext("1 + 1");
vm.runInThisContext("1 + 1") /* static */;
vm.runInNewContext("2 + 2", sandbox);
vm.runInContext('fixed', context);
new vm.Script("1 + 1");
vm.runInThisContext();
vm.runInThisContext(`/fixed`);
myvm.runInThisContext(payload);
ns.vm.runInThisContext(payload);
runInThisContext(payload);
new Script(payload);
vm.Script(payload);
