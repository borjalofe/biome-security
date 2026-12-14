// Safe cases for noOpenRedirect.
// These are the lines the rule leaves alone, which is not the same as safe code: the target can
// still arrive through a wrapper, another file, or a setter this rule does not read.
const res = response();

res.redirect("/login");
res.redirect('/home');
res.redirect(`/fixed`);
res.redirect();
ns.res.redirect(next);
redirect(next);
res.writeHead(302, { location: "/login" });
res.writeHead(302, { Location: 'x' });
res.writeHead(302, { Location: `/fixed` });
res.writeHead(302, { Location: "/login" });
res.writeHead(302);
res.writeHead(302, headers);
res.writeHead(302, { "X-Frame-Options": "*" });
res.setHeader("Location", next);
res.redirect(301, "/login");
res.redirect(301);
res.writeHead(302, { Location: `/price$` });
