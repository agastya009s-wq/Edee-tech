const crypto = require("crypto");

const ALLOWED_SERVICES = new Set([
  "Doctor Consultation",
  "Dental Checkup",
  "Salon Appointment",
  "Business Strategy Call"
]);

const ALLOWED_SLOTS = new Set([
  "Tomorrow, 10:30 AM",
  "Tomorrow, 2:00 PM",
  "Tomorrow, 5:30 PM"
]);

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

function sanitizeText(value, maxLen) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, maxLen);
}

function hashIp(ip) {
  const salt = process.env.ADMIN_API_KEY || "edee-tech-local-salt";
  return crypto.createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 16);
}

function validateBooking(req, res, next) {
  const { name, service, slot, website } = req.body || {};
  if (website) return res.status(400).json({ error: "Invalid submission." });

  const cleanName = sanitizeText(name, 80);
  if (cleanName.length < 2) return res.status(400).json({ error: "Please enter a valid name." });
  if (!ALLOWED_SERVICES.has(service)) return res.status(400).json({ error: "Selected service is not valid." });
  if (!ALLOWED_SLOTS.has(slot)) return res.status(400).json({ error: "Selected time slot is not valid." });

  req.validatedBooking = { name: cleanName, service, slot };
  next();
}

function validateContact(req, res, next) {
  const { name, email, message, company_url } = req.body || {};
  if (company_url) return res.status(400).json({ error: "Invalid submission." });

  const cleanName = sanitizeText(name, 80);
  const cleanEmail = sanitizeText(email, 120).toLowerCase();
  const cleanMessage = sanitizeText(message, 1000);

  if (cleanName.length < 2) return res.status(400).json({ error: "Please enter a valid name." });
  if (!EMAIL_RE.test(cleanEmail)) return res.status(400).json({ error: "Please enter a valid email address." });
  if (cleanMessage.length < 10) return res.status(400).json({ error: "Please describe your workflow (at least 10 characters)." });

  req.validatedContact = { name: cleanName, email: cleanEmail, message: cleanMessage };
  next();
}

module.exports = { validateBooking, validateContact, hashIp };
