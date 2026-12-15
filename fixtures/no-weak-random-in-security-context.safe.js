// Math.random() outside a security-named target, and a security name fed by crypto.
const jitter = Math.random() * 100;
const offset = Math.random() * 10;
const bytes = crypto.randomBytes(16);
const token = crypto.randomUUID();
const id = crypto.randomUUID();
const tokenBytes = crypto.randomBytes(32);
Math.random();
render(Math.random());
const sample = Math.random() < 0.5;
