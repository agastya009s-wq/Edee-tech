const crypto = require("crypto");

function requireAdminKey(req, res, next) {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey || configuredKey.startsWith("CHANGE_ME")) {
    return res.status(503).json({ error: "Admin endpoint is not configured securely." });
  }

  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";

  if (!token) {
    return res.status(401).json({ error: "Authentication required." });
  }

  const expectedBuf = Buffer.from(configuredKey, "utf8");
  const providedBuf = Buffer.from(token, "utf8");

  if (expectedBuf.length !== providedBuf.length) {
    return res.status(403).json({ error: "Access denied." });
  }

  if (!crypto.timingSafeEqual(expectedBuf, providedBuf)) {
    return res.status(403).json({ error: "Access denied." });
  }

  next();
}

module.exports = { requireAdminKey };
