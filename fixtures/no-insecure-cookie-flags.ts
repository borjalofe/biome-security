export function handler(res: any, v: string): void {
  res.cookie("sid", v, { httpOnly: false });
  res.cookie("sid", v, { httpOnly: true, secure: true });
}
