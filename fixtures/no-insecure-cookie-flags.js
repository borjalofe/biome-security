// Every line here reports: an insecure cookie flag in one of the shapes the rule reads.
export function handler(res, v) {
  res.cookie("sid", v, { httpOnly: false });
  res.cookie("sid", v, { secure: false });
  res.cookie("sid", v, { sameSite: "none" });
  res.setHeader("Set-Cookie", `sid=${v}; SameSite=None`);
  res.setHeader("Set-Cookie", "sid=" + v + "; SameSite=None");
  res.cookie("sid", v, {
    httpOnly: false,
    secure: true,
  });
  cookie("sid", v, { secure: false });
  cookieJar.cookie("sid", v, { secure: false });
}
