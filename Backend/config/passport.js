const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/User");

// ================================
// Google OAuth Strategy
// ================================
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL, // http://localhost:5000/auth/google/callback
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // 🔹 Google may return multiple emails
        const email = profile.emails && profile.emails[0].value;

        if (!email) {
          return done(new Error("No email found from Google"), null);
        }

        // 1️⃣ Check if user already exists by email
        let user = await User.findOne({ email });

        if (user) {
          // 2️⃣ If user exists but Google not linked → link it
          if (!user.googleId) {
            user.googleId = profile.id;
            user.authProvider = "google";
            await user.save();
          }
          return done(null, user);
        }

        // 3️⃣ If user does NOT exist → create new user
        user = await User.create({
          name: profile.displayName,
          email: email,
          googleId: profile.id,
          authProvider: "google",
        });

        return done(null, user);
      } catch (err) {
        console.error("Passport Google error:", err);
        return done(err, null);
      }
    }
  )
);

// ================================
// These are REQUIRED even if
// session:false is used
// ================================
passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

module.exports = passport;
