// routes/auth.js
import { Router } from "express";
import passport from "passport";

const router = Router();

// Kick off Google OAuth
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

// Handle Google OAuth callback
router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect:
      (process.env.CLIENT_ORIGIN || "http://localhost:3000") + "/brand/auth",
    session: true,
  }),
  (req, res) => {
    const client = process.env.CLIENT_ORIGIN || "http://localhost:3000";
    res.send(`<!doctype html><html><body>
      <script>
        try { window.opener && window.opener.postMessage({ type: "oauth-success" }, "${client}"); } catch(e) {}
        window.top.location = "${client}/brand/dashboard";
      </script>
      </body></html>`);
  }
);

// Logout
router.get("/logout", (req, res, next) => {
  req.logout(err => {
    if (err) return next(err);
    req.session?.destroy?.(() => {
      res.clearCookie("connect.sid");
      res.redirect(process.env.CLIENT_ORIGIN || "http://localhost:3000");
    });
  });
});

export default router;
