const { Resend } = require("resend");

const isConfigured = () => Boolean(process.env.RESEND_API_KEY);

// Lazily constructed so requiring this file doesn't throw when the API key
// isn't set yet (e.g. in local dev before you've signed up for Resend).
let client = null;
const getClient = () => {
  if (!client) client = new Resend(process.env.RESEND_API_KEY);
  return client;
};

// Resend requires a verified sending domain in production; onboarding@resend.dev
// works out of the box for testing without domain verification.
const FROM = process.env.RESEND_FROM_EMAIL || "HireHub <onboarding@resend.dev>";

const STATUS_COPY = {
  shortlisted: {
    subject: (jobTitle) => `You've been shortlisted for ${jobTitle}`,
    heading: "You've been shortlisted!",
    body: (jobTitle, recruiterName) =>
      `Good news — ${recruiterName} has shortlisted your application for <strong>${jobTitle}</strong>. Keep an eye on your HireHub applications for the next update.`,
  },
  accepted: {
    subject: (jobTitle) => `You got an offer for ${jobTitle}`,
    heading: "Congratulations — you got an offer!",
    body: (jobTitle, recruiterName) =>
      `${recruiterName} has accepted your application for <strong>${jobTitle}</strong>. Check your HireHub dashboard for details.`,
  },
  rejected: {
    subject: (jobTitle) => `Update on your application for ${jobTitle}`,
    heading: "Application update",
    body: (jobTitle, recruiterName) =>
      `${recruiterName} has decided not to move forward with your application for <strong>${jobTitle}</strong> this time. Don't let it stop you — new roles are posted on HireHub all the time.`,
  },
  finished: {
    subject: (jobTitle) => `Your role at ${jobTitle} has wrapped up`,
    heading: "Position marked as finished",
    body: (jobTitle, recruiterName) =>
      `${recruiterName} has marked your position for <strong>${jobTitle}</strong> as finished. Thanks for your work — feel free to leave a rating on HireHub.`,
  },
};

// Only these four statuses are worth emailing someone about; "applied" is
// the applicant's own action, and "deleted"/"cancelled" are usually side
// effects of something else (a job being removed, another application
// being accepted) rather than a decision about this specific person.
const NOTIFIABLE_STATUSES = Object.keys(STATUS_COPY);

const buildHtml = ({ heading, body }) => `
  <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
    <div style="background:#14162B; color:#FAF6EE; padding:24px; border-radius:12px 12px 0 0;">
      <strong style="font-size:18px;">HireHub</strong>
    </div>
    <div style="border:1px solid #e2e2e9; border-top:none; padding:24px; border-radius:0 0 12px 12px;">
      <h2 style="margin-top:0; color:#14162B;">${heading}</h2>
      <p style="color:#3f3f52; line-height:1.5;">${body}</p>
    </div>
  </div>
`;

// Fire-and-forget by design: a failed email should never fail the status
// update request it's attached to. Call this after the DB write succeeds
// and don't await it in a way that blocks the response.
async function sendStatusChangeEmail({ to, status, jobTitle, recruiterName }) {
  if (!NOTIFIABLE_STATUSES.includes(status)) return;
  if (!isConfigured()) {
    console.log(`[email] Skipped ${status} email to ${to} - RESEND_API_KEY not set`);
    return;
  }

  const copy = STATUS_COPY[status];
  try {
    await getClient().emails.send({
      from: FROM,
      to,
      subject: copy.subject(jobTitle),
      html: buildHtml({ heading: copy.heading, body: copy.body(jobTitle, recruiterName) }),
    });
  } catch (err) {
    // Deliberately swallowed - see fire-and-forget note above.
    console.error(`[email] Failed to send ${status} email to ${to}:`, err.message);
  }
}

module.exports = { sendStatusChangeEmail, isConfigured };
