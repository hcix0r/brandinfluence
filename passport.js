// passport.js
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user || null);
  } catch (err) {
    done(err, null);
  }
});

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL || "http://localhost:5000/auth/google/callback",
    },
    // Verify callback
    async (_accessToken, _refreshToken, profile, done) => {
      try {
       user = await User.create({
  googleId: profile.id,
  name: profile.displayName || "",
  displayName: profile.displayName || "",
  email: profile.emails?.[0]?.value || "",
  image: profile.photos?.[0]?.value || "",
  role: "brand"
});

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);
