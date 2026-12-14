// Positive cases for noOpenRedirect.
// Each line sends a redirect target the rule cannot prove is a literal path.
const res = response();

res.redirect(req.query.next);
res.redirect(payload);
res.location(req.body.url);
response.redirect(next);
res.redirect(`/a${next}`);
res.redirect({ path: "/x" });
res.redirect("/" + next);
res.redirect(String(next));
res.writeHead(302, { Location: next });
res.writeHead(302, { location: next });
res.writeHead(301, { "Location": req.query.next });
res.writeHead(302, { Location: `/a${next}` });
res.writeHead(302, { Location: "/a" + next });
res.writeHead(302, { Location: getTarget() });
res.redirect(301, req.query.next);
res.redirect("/a" + "/b");
res.redirect(("/a"));
res.redirect(list[next]);
res.redirect(["/a"]);
