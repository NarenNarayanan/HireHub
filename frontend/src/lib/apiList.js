export const server = import.meta.env.VITE_API_URL || "http://localhost:4444";

// Resumes/profile photos uploaded after the Cloudinary migration are stored
// as full URLs (e.g. "https://res.cloudinary.com/..."). Records created
// before that migration still have the old relative "/host/resume/<file>"
// shape served by the legacy download route. This makes both work without
// having to touch every call site that reads a stored file path.
export const resolveFileUrl = (path) => {
  if (!path) return "";
  return /^https?:\/\//.test(path) ? path : `${server}${path}`;
};

const apiList = {
  login: `${server}/auth/login`,
  signup: `${server}/auth/signup`,
  // Full-page redirect (not an axios call) - Google needs to own the tab
  // for the consent screen, then bounces back to /oauth/callback.
  google: `${server}/auth/google`,
  completeProfile: `${server}/auth/complete-profile`,
  uploadResume: `${server}/upload/resume`,
  uploadProfileImage: `${server}/upload/profile`,
  jobs: `${server}/api/jobs`,
  applications: `${server}/api/applications`,
  rating: `${server}/api/rating`,
  user: `${server}/api/user`,
  applicants: `${server}/api/applicants`,
  aiJobMatch: `${server}/api/ai/job-match`,
  analyticsSummary: `${server}/api/analytics/summary`,
};

export default apiList;
