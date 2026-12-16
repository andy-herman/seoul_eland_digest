// Returns the visitor's country as Vercel's edge sees it (x-vercel-ip-country),
// so the English homepage can send first-time readers in Korea to /ko and in
// Brazil or Portugal to /pt (see site/src/components/LanguageRouting.astro).
// Nothing is logged or stored; the response is private and never cached.
module.exports = (req, res) => {
  const raw = req.headers["x-vercel-ip-country"];
  const country = typeof raw === "string" && /^[A-Z]{2}$/.test(raw) ? raw : null;
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.status(200).send(JSON.stringify({ country }));
};
