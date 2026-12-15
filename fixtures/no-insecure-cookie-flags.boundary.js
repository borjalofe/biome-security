// Boundary shapes: what the call regex reaches, and what stays below it.
export function handler(res, v, isProd) {
  res.cookie("sid", v, { "httpOnly": false });
  res.cookie("sid", v, { httpOnly: !isProd });
  res.cookie("sid", v, { secure: true, httpOnly: false });
  res.cookie("sid", v, { sameSite: 'None' });
  setCookie("sid", v, { secure: false });
  app.route("/x").cookie("sid", v, { secure: false });
  res.setHeader("Set-Cookie", serialize({ sameSite: "none" }));
  res.setHeader("Set-Cookie", `sid=${v}; samesite=None`);
  res.set({
    "Set-Cookie": `sid=${v}; SameSite=None`,
  });
  res.cookie("sid", v, { httpOnly: false, secure: false, sameSite: "none" });
}
