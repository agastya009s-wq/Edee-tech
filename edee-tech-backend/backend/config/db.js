const fs = require("fs");
const path = require("path");

const dataDir = path.join(__dirname, "..", "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

function readJson(file) {
  const fullPath = path.join(dataDir, file);
  if (!fs.existsSync(fullPath)) return [];
  try {
    return JSON.parse(fs.readFileSync(fullPath, "utf8"));
  } catch {
    return [];
  }
}

function writeJson(file, rows) {
  const fullPath = path.join(dataDir, file);
  const tmpPath = `${fullPath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(rows, null, 2), "utf8");
  fs.renameSync(tmpPath, fullPath);
}

module.exports = {
  addBooking(entry) {
    const rows = readJson("bookings.json");
    const record = { id: rows.length + 1, ...entry, created_at: new Date().toISOString() };
    rows.unshift(record);
    writeJson("bookings.json", rows);
    return record;
  },
  getBookings(limit = 100) {
    return readJson("bookings.json").slice(0, limit);
  },
  addContact(entry) {
    const rows = readJson("contacts.json");
    const record = { id: rows.length + 1, ...entry, created_at: new Date().toISOString() };
    rows.unshift(record);
    writeJson("contacts.json", rows);
    return record;
  },
  getContacts(limit = 100) {
    return readJson("contacts.json").slice(0, limit);
  }
};
   
