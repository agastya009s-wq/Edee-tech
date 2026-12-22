const express = require("express");
const crypto = require("crypto");
const db = require("../config/db");
const { bookingLimiter, adminLimiter } = require("../middleware/rateLimiter");
const { requireAdminKey } = require("../middleware/auth");
const { validateBooking, hashIp } = require("../middleware/validate");

const router = express.Router();

router.post("/", bookingLimiter, validateBooking, (req, res, next) => {
  try {
    const { name, service, slot } = req.validatedBooking;
    const refId = `EDEE-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const ipHash = hashIp(req.ip || "unknown");

    db.addBooking({ ref_id: refId, name, service, slot, ip_hash: ipHash });
    return res.status(201).json({ refId, service, slot, status: "confirmed" });
  } catch (err) {
    next(err);
  }
});

router.get("/admin", adminLimiter, requireAdminKey, (_req, res, next) => {
  try {
    const rows = db.getBookings(100);
    return res.json({ count: rows.length, bookings: rows });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
 
