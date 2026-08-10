const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const passportJWT = require("passport-jwt");
const GoogleStrategy = require("passport-google-oauth20").Strategy;

const JWTStrategy = passportJWT.Strategy;
const ExtractJWT = passportJWT.ExtractJwt;

const User = require("../db/User");
const authKeys = require("./authKeys");

// Strips out fields we never want to send back to the client (password hash, __v, ...)
const omitKeys = (source, keysToOmit) => {
  const cleaned = {};
  Object.keys(source).forEach((key) => {
    if (!keysToOmit.includes(key)) {
      cleaned[key] = source[key];
    }
  });
  return cleaned;
};

const SENSITIVE_FIELDS = ["password", "__v"];

// Email + password login
passport.use(
  new LocalStrategy(
    {
      usernameField: "email",
      passReqToCallback: true,
    },
    (req, email, password, done) => {
      User.findOne({ email }, (err, user) => {
        if (err) return done(err);

        if (!user) {
          return done(null, false, { message: "User does not exist" });
        }

        user
          .login(password)
          .then(() => {
            user["_doc"] = omitKeys(user["_doc"], SENSITIVE_FIELDS);
            return done(null, user);
          })
          .catch(() => {
            return done(null, false, { message: "Password is incorrect." });
          });
      });
    }
  )
);

// "Continue with Google" - only registered when credentials are actually
// configured, so a dev environment without them still boots cleanly and
// just won't offer the Google button's routes.
if (authKeys.googleClientId && authKeys.googleClientSecret) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: authKeys.googleClientId,
        clientSecret: authKeys.googleClientSecret,
        callbackURL: authKeys.googleCallbackUrl,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value?.toLowerCase();

          // Already linked this Google account before -> just log them in.
          let user = await User.findOne({ googleId: profile.id });
          if (user) {
            user["_doc"] = omitKeys(user["_doc"], SENSITIVE_FIELDS);
            return done(null, user);
          }

          // A local (email/password) account with the same email already
          // exists -> link the Google id to it instead of creating a
          // duplicate account for the same person.
          if (email) {
            user = await User.findOne({ email });
            if (user) {
              user.googleId = profile.id;
              await user.save();
              user["_doc"] = omitKeys(user["_doc"], SENSITIVE_FIELDS);
              return done(null, user);
            }
          }

          // Brand-new person. We deliberately don't set `type` here - Google
          // never tells us whether this is a recruiter or an applicant, so
          // the account is created role-less and the frontend routes them
          // through a short onboarding step (POST /auth/complete-profile)
          // before anything else will work for them.
          user = new User({ email, googleId: profile.id });
          await user.save();
          user["_doc"] = omitKeys(user["_doc"], SENSITIVE_FIELDS);
          return done(null, user);
        } catch (err) {
          return done(err);
        }
      }
    )
  );
}

// Bearer token verification for protected routes
passport.use(
  new JWTStrategy(
    {
      jwtFromRequest: ExtractJWT.fromAuthHeaderAsBearerToken(),
      secretOrKey: authKeys.jwtSecretKey,
    },
    (payload, done) => {
      User.findById(payload._id)
        .then((user) => {
          if (!user) {
            return done(null, false, { message: "JWT Token does not exist" });
          }
          user["_doc"] = omitKeys(user["_doc"], SENSITIVE_FIELDS);
          return done(null, user);
        })
        .catch((err) => {
          return done(err, false, { message: "Incorrect Token" });
        });
    }
  )
);

module.exports = passport;
