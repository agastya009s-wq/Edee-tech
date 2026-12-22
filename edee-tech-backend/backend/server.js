require("dotenv").config();
const path = require("path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const hpp = require("hpp");

const { globalLimiter } = require("./middleware/rateLimiter");
const bookingsRoute = require("./routes/bookings");
const contactRoute = require("./routes/contact");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"]
      }
    },
    crossOriginEmbedderPolicy: false
  })
);

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Origin blocked by CORS policy."));
    },
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

app.use(express.json({ limit: "10kb" }));
app.use(hpp());
app.use(globalLimiter);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/bookings", bookingsRoute);
app.use("/api/contact", contactRoute);

const frontendDir = path.join(__dirname, "..", "..", "edee-tech-frontend", "frontend");
app.use(express.static(frontendDir, { index: "index.html", dotfiles: "deny" }));

app.use("/api/*", (_req, res) => {
  res.status(404).json({ error: "API route not found." });
});

app.use((err, _req, res, _next) => {
  if (err && err.message === "Origin blocked by CORS policy.") return res.status(403).json({ error: "Origin not allowed." });
  if (err && err.type === "entity.parse.failed") return res.status(400).json({ error: "Malformed JSON payload." });
  if (err && err.type === "entity.too.large") return res.status(413).json({ error: "Payload too large." });
  console.error("[SERVER_ERROR]", err.message);
  return res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`Edee Tech server running on http://localhost:${PORT}`);
});
