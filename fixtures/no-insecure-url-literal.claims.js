// Shapes the rule does not catch: it reads literal text only, so nothing here reports.
"http://api.example.com/v1";
const base = "https://api.example.com";
const assembled = base + "/v1";
const fromConfig = config.apiUrl;
const template = `http://api.example.com/v1`;
const bare = "//api.example.com/v1";
const host = "api.example.com";
const prose = "see http://api.example.com";
const socket = "ws://api.example.com/socket";
