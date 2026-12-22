const express = require("express");
const crypto = require("crypto");
const db = require("../config/db");
const { contactLimiter, adminLimiter } = require("../middleware/rateLimiter");
const { requireAdminKey } = require("../middleware/auth");
const { validateContact, hashIp } = require("../middleware/validate");

const router = express.Router();

const insertContact = db.prepare(`
  INSERT INTO contact_requests (ticket_id, name, email, message, ip_hash)
  VALUES (?, ?, ?, ?, ?)
`);

const listContacts = db.prepare(`
  SELECT id, ticket_id, name, email, message, created_at
  FROM contact_requests
  ORDER BY id DESC
  LIMIT 100
`);

router.post("/", contactLimiter, validateContact, (req, res, next) => {
  try {
    const { name, email, message } = req.validatedContact;
    const ticketId = `REQ-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const ipHash = hashIp(req.ip || "unknown");

    insertContact.run(ticketId, name, email, message, ipHash);
    return res.status(201).json({ ticketId, status: "received" });
  } catch (err) {
    next(err);
  }
});

router.get("/admin", adminLimiter, requireAdminKey, (_req, res, next) => {
  try {
    const rows = listContacts.all();
    return res.json({ count: rows.length, requests: rows });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
