const express = require("express");
const crypto = require("crypto");
const db = require("../config/db");
const { bookingLimiter, adminLimiter } = require("../middleware/rateLimiter");
const { requireAdminKey } = require("../middleware/auth");
const { validateBooking, hashIp } = require("../middleware/validate");

const router = express.Router();

const insertBooking = db.prepare(`
  INSERT INTO bookings (ref_id, name, service, slot, ip_hash)
  VALUES (?, ?, ?, ?, ?)
`);

const listBookings = db.prepare(`
  SELECT id, ref_id, name, service, slot, created_at
  FROM bookings
  ORDER BY id DESC
  LIMIT 100
`);

router.post("/", bookingLimiter, validateBooking, (req, res, next) => {
  try {
    const { name, service, slot } = req.validatedBooking;
    const refId = `EDEE-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const ipHash = hashIp(req.ip || "unknown");

    insertBooking.run(refId, name, service, slot, ipHash);
    return res.status(201).json({ refId, service, slot, status: "confirmed" });
  } catch (err) {
    next(err);
  }
});

router.get("/admin", adminLimiter, requireAdminKey, (_req, res, next) => {
  try {
    const rows = listBookings.all();
    return res.json({ count: rows.length, bookings: rows });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
