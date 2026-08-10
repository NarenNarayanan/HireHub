// Centralised place to read auth-related secrets.
// Falling back to a dev-only default keeps `npm start` working out of the box,
// but production deployments should always set JWT_SECRET in the environment.
module.exports = {
  jwtSecretKey: process.env.JWT_SECRET || "dev_only_change_me",
  googleClientId: process.env.GOOGLE_CLIENT_ID,
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
  googleCallbackUrl: process.env.GOOGLE_CALLBACK_URL || "http://localhost:4444/auth/google/callback",
  // Where to send the browser back to once a Google login/signup finishes.
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
};
