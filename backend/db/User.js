const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
require("mongoose-type-email");

let userSchema = new mongoose.Schema(
  {
    email: {
      type: mongoose.SchemaTypes.Email,
      unique: true,
      lowercase: true,
      required: true,
    },
    // Only local (email/password) accounts have a password - Google accounts
    // authenticate entirely through Google and never set one.
    password: {
      type: String,
      required: function () {
        return !this.googleId;
      },
    },
    // Present only for accounts created via "Continue with Google".
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    // Google tells us a name/email/photo, never a role, so a brand-new
    // Google account is created with no type and finishes onboarding
    // (POST /auth/complete-profile) before it can do anything else.
    type: {
      type: String,
      enum: ["recruiter", "applicant"],
      required: function () {
        return !this.googleId;
      },
    },
  },
  { collation: { locale: "en" } }
);

// Password hashing
userSchema.pre("save", function (next) {
  let user = this;

  // if the data is not modified, or this is a Google account with no
  // password to hash
  if (!user.isModified("password") || !user.password) {
    return next();
  }

  bcrypt.hash(user.password, 10, (err, hash) => {
    if (err) {
      return next(err);
    }
    user.password = hash;
    next();
  });
});

// Password verification upon login
userSchema.methods.login = function (password) {
  let user = this;

  return new Promise((resolve, reject) => {
    // Google-only accounts have no password hash to compare against - fail
    // clearly instead of letting bcrypt throw on an undefined hash.
    if (!user.password) {
      return reject();
    }

    bcrypt.compare(password, user.password, (err, result) => {
      if (err) {
        reject(err);
      }
      if (result) {
        resolve();
      } else {
        reject();
      }
    });
  });
};

module.exports = mongoose.model("UserAuth", userSchema);
