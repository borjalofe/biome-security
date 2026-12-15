// Shapes that stay silent, and the bypasses named in docs/rules/no-insecure-cookie-flags.md.
export function handler(res, v, options, headers) {
  res.cookie("sid", v, { httpOnly: true, secure: true, sameSite: "strict" });
  res.cookie("theme", v);
  res.cookie("sid", v, options);
  res.cookie("sid", v, { httpOnly: isProduction, secure: behindTls });
  res.cookie("sid", v, { only: true });
  res.cookie("sid", v, { secure: "false" });
  res.cookie("sid", v, { sameSite: "lax" });
  res.cookie("sid", v, { SameSite: "none" });
  res.cookies("sid", v, { secure: false });
  ns.mod.cookie("sid", v, { secure: false });
  res.setHeader("Set-Cookie", `sid=${v}; SameSite=Lax`);
  res.setHeader("Set-Cookie", `sid=${v}; HttpOnly; Secure`);
  res.setHeader("Set-Cookie", cookieValue);
  res.setHeader("Set-Cookie", `sid=${v}; SameSite=${sameSite}`);
  const header = "SameSite=None";
  const cookieOptions = { httpOnly: false };
  res.cookie("sid", v, cookieOptions);
  headers["Set-Cookie"] = `sid=${v}; SameSite=None`;
}
