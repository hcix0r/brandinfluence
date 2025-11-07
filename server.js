// server.js
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import session from "express-session";
import passport from "passport";
import "./passport.js"; // registers Google strategy + serialize/deserialize
import authRoutes from "./routes/auth.js";

const app = express();

/* ------------ Core middleware ------------ */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Allow frontend to send/receive cookies
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
);

// If you run behind a proxy later (Render/Vercel/Nginx), keep this enabled.
app.set("trust proxy", 1);

/* ------------ Session (MUST be before passport) ------------ */
app.use(
  session({
    secret: process.env.SESSION_SECRET || "change_me_in_env",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax", // works with Google redirect
      secure: process.env.NODE_ENV === "production", // false on localhost
      // maxAge: 7 * 24 * 60 * 60 * 1000, // optional TTL
    },
  })
);

// Guard: ensure methods Passport expects exist
app.use((req, _res, next) => {
  if (req.session && typeof req.session.regenerate !== "function") {
    req.session.regenerate = (cb) => (typeof cb === "function" ? cb() : undefined);
  }
  if (req.session && typeof req.session.save !== "function") {
    req.session.save = (cb) => (typeof cb === "function" ? cb() : undefined);
  }
  next();
});

/* ------------ Passport ------------ */
app.use(passport.initialize());
app.use(passport.session());
app.use((req, res, next) => {
  if (req.path.startsWith("/auth")) {
    console.log("[AUTH TRACE]", req.method, req.path, {
      hasSession: !!req.session,
      regenType: typeof req.session?.regenerate,
      userPresent: !!req.user,
    });
  }
  next();
});


/* ------------ Database ------------ */

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
      tlsInsecure: true,                  // TEMP ONLY — helps diagnose TLS issues
      // tlsAllowInvalidCertificates: true // optional alternate temporary flag
    });
    console.log("✅ Connected to MongoDB Atlas");
  } catch (err) {
    console.error("❌ Mongo connect error:");
    console.error("name:", err.name);
    console.error("code:", err.code);
    console.error("reason:", err.reason?.codeName || err.message);
    process.exit(1);
  }
})();


/* ------------ Routes ------------ */
app.get("/", (_req, res) => res.send("Backend running"));
app.get("/me", (req, res) => {
  res.json({
    loggedIn: !!req.user,
    user: req.user
      ? {
          name: req.user.name || req.user.displayName || "",
          email: req.user.email || "",
          role: req.user.role || "brand",
          image: req.user.image || ""
        }
      : null
  });
});

app.use("/auth", authRoutes);


/* ------------ Error handler (optional) ------------ */
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal Server Error" });
});

/* ------------ Start server ------------ */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));


app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));
app.get("/brand/overview", (_req, res) => {
  res.json({
    kpis: { spend: 128000, ctr: 0.042, cpa: 18.7, activeCampaigns: 6 },
    trend: [
      { label: "M", value: 0.22 },
      { label: "T", value: 0.38 },
      { label: "W", value: 0.57 },
      { label: "T", value: 0.44 },
      { label: "F", value: 0.7 },
      { label: "S", value: 0.63 },
      { label: "S", value: 0.52 },
    ],
  });
});

app.get("/brand/campaigns", (_req, res) => {
  res.json([
    { id: "c1", name: "Holiday Awareness", status: "Active", budget: 60000, spent: 41000, ctr: 0.048, startDate: "2025-10-01", endDate: "2025-12-31" },
    { id: "c2", name: "Micro Creator UGC", status: "Paused", budget: 25000, spent:  9000, ctr: 0.031, startDate: "2025-09-10", endDate: "2025-11-15" },
    { id: "c3", name: "App Launch Wave 2", status: "Draft",  budget: 40000, spent:     0, ctr: 0.000, startDate: "2025-11-20", endDate: "2026-01-05" },
  ]);
});

app.get("/brand/influencers", (_req, res) => {
  res.json([
    { id: "i1", name: "Aarav Shah",   niche: "Tech",      reach: 320000, status: "Invited" },
    { id: "i2", name: "Meera Kapoor", niche: "Lifestyle", reach: 180000, status: "Negotiating" },
    { id: "i3", name: "Karthik Rao",  niche: "Gaming",    reach: 520000, status: "Active" },
    { id: "i4", name: "Isha Verma",   niche: "Beauty",    reach: 240000, status: "Shortlisted" },
  ]);
});
