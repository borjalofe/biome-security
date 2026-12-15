// Math.random() feeding a target a security context names.
const token = Math.random().toString(36).slice(2);
user.resetToken = Math.random();
const payload = {
  sessionId: Math.random().toString(),
};
const apiKey = Math.random().toString(36);
const salt = Math.random().toString(36);
const csrf = Math.random().toString(36);
const nonce = Math.random().toString(36);
state.id = Math.random();
state.secret += Math.random();
const sessionToken =
  Math.random().toString(36);
class Session {
  id = Math.random();
}
