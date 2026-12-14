// Positive cases for noVmRunInThisContext.
// Each line compiles a string the rule cannot prove is a literal.
vm.runInThisContext(payload);
vm.runInNewContext(code, sandbox);
new vm.Script(payload);
vm.runInContext(source, context);
vm.runInThisContext(`a${b}`);
vm.runInThisContext("a" + b);
vm.runInThisContext(getCode());
new vm.Script(payload, { filename: "x.js" });
