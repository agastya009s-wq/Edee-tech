const express = require("express");
const crypto = require("crypto");
const db = require("../config/db");
const { contactLimiter, adminLimiter } = require("../middleware/rateLimiter");
const { requireAdminKey } = require("../middleware/auth");
const { validateContact, hashIp } = require("../middleware/validate");

const router = express.Router();

router.post("/", contactLimiter, validateContact, (req, res, next) => {
  try {
    const { name, email, message } = req.validatedContact;
    const ticketId = `REQ-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const ipHash = hashIp(req.ip || "unknown");

    db.addContact({ ticket_id: ticketId, name, email, message, ip_hash: ipHash });
    return res.status(201).json({ ticketId, status: "received" });
  } catch (err) {
    next(err);
  }
});

router.get("/admin", adminLimiter, requireAdminKey, (_req, res, next) => {
  try {
    const rows = db.getContacts(100);
    return res.json({ count: rows.length, requests: rows });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
