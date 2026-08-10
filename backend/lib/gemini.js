// Talks to Gemini 2.5 Flash's generateContent endpoint using response-schema
// JSON mode, so the model is constrained to return exactly the shape we
// need instead of free-form prose we'd have to parse.
//
// Uses Node's built-in fetch (Node 18+) rather than the @google/genai SDK,
// to avoid pulling in another dependency for a single API call.

const MODEL = "gemini-2.5-flash";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const isConfigured = () => Boolean(process.env.GEMINI_API_KEY);

// Gemini's schema dialect (a restricted subset of OpenAPI/JSON Schema —
// note the upper-case type names, that's intentional, not a typo).
const matchResponseSchema = {
  type: "OBJECT",
  properties: {
    matchScore: {
      type: "INTEGER",
      description: "Overall fit score from 0 to 100 based on skill and experience overlap",
    },
    strengths: {
      type: "ARRAY",
      items: { type: "STRING" },
      description: "Exactly 3 short phrases (under 8 words each) on why the applicant fits this job",
    },
    skillGaps: {
      type: "ARRAY",
      items: { type: "STRING" },
      description: "2 to 3 short phrases naming skills the job wants that the applicant's profile doesn't show",
    },
    sopTip: {
      type: "STRING",
      description:
        "One specific, actionable sentence suggesting what to emphasize in a statement of purpose for this job",
    },
  },
  required: ["matchScore", "strengths", "skillGaps", "sopTip"],
};

const buildPrompt = ({ job, applicant }) => {
  const educationLine = applicant.education
    .map((e) => `${e.institutionName} (${e.startYear}-${e.endYear || "ongoing"})`)
    .join("; ");

  return `You are helping a job applicant understand how well their profile matches a job posting. Be honest and specific, not flattering - a low score for a poor match is more useful than a generous one.

JOB
Title: ${job.title}
Type: ${job.jobType}
Relevant/required skills: ${job.skillsets.join(", ") || "none listed"}
Duration: ${job.duration === 0 ? "Flexible" : `${job.duration} months`}

APPLICANT
Name: ${applicant.name}
Skills: ${applicant.skills.join(", ") || "none listed"}
Education: ${educationLine || "none listed"}

Score the overall fit 0-100 based on skill and experience overlap. List exactly 3 strengths grounded in the applicant's actual listed skills, 2-3 skill gaps naming things the job wants that aren't in the applicant's skill list, and one concrete, specific tip (not generic advice) for what this applicant should emphasize in their statement of purpose for this particular job.`;
};

// Throws an Error with a `.status` (HTTP status from Gemini, when available)
// so the route handler can distinguish "rate limited" from "broken".
async function getJobMatch({ job, applicant }) {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": process.env.GEMINI_API_KEY,
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: buildPrompt({ job, applicant }) }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: matchResponseSchema,
        temperature: 0.4,
      },
    }),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    const error = new Error(`Gemini API error ${response.status}`);
    error.status = response.status;
    error.body = body;
    throw error;
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Gemini returned an empty response");
  }

  return JSON.parse(text);
}

module.exports = { getJobMatch, isConfigured };
