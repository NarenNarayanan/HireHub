import { useState } from "react";
import axios from "axios";
import { Sparkles, CheckCircle2, Circle, Lightbulb, RefreshCw } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardBody } from "./ui/card";
import { Skeleton } from "./ui/skeleton";
import apiList from "../lib/apiList";
import { cn } from "../lib/utils";

const scoreTier = (score) => {
  if (score >= 75) return { label: "Strong match", tone: "text-sage-600", ring: "stroke-sage" };
  if (score >= 45) return { label: "Partial match", tone: "text-marigold-700", ring: "stroke-marigold" };
  return { label: "Limited match", tone: "text-coral-600", ring: "stroke-coral" };
};

const ScoreRing = ({ score }) => {
  const tier = scoreTier(score);
  const circumference = 2 * Math.PI * 26;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
      <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
        <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" className="text-ink-100" strokeWidth="6" />
        <circle
          cx="32"
          cy="32"
          r="26"
          fill="none"
          className={tier.ring}
          strokeWidth="6"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className={cn("absolute font-mono text-base font-semibold", tier.tone)}>{score}</span>
    </div>
  );
};

const AiFitSkeleton = () => (
  <Card>
    <CardBody className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <Skeleton className="h-16 w-16 rounded-full" />
        <div className="flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-2 h-3 w-full" />
        </div>
      </div>
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-3/4" />
      <Skeleton className="h-14 w-full rounded-xl" />
    </CardBody>
  </Card>
);

const AiFitCheck = ({ jobId }) => {
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [match, setMatch] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchMatch = (refresh = false) => {
    setStatus("loading");
    axios
      .post(
        apiList.aiJobMatch,
        { jobId, refresh },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      )
      .then((response) => {
        setMatch(response.data);
        setStatus("success");
      })
      .catch((err) => {
        const httpStatus = err.response?.status;
        const message =
          httpStatus === 429
            ? "AI matching has hit its free-tier rate limit for now. Try again in a minute."
            : err.response?.data?.message || "Couldn't run the AI fit check right now.";
        setErrorMessage(message);
        setStatus("error");
      });
  };

  if (status === "idle") {
    return (
      <Button
        type="button"
        variant="secondary"
        onClick={() => fetchMatch(false)}
        className="w-full gap-2"
      >
        <Sparkles className="h-4 w-4" />
        Check AI fit for this role
      </Button>
    );
  }

  if (status === "loading") return <AiFitSkeleton />;

  if (status === "error") {
    return (
      <Card className="border-coral-100 bg-coral-50/40">
        <CardBody className="flex flex-col gap-3">
          <p className="text-sm text-coral-600">{errorMessage}</p>
          <Button type="button" variant="secondary" size="sm" onClick={() => fetchMatch(false)} className="self-start">
            Try again
          </Button>
        </CardBody>
      </Card>
    );
  }

  const tier = scoreTier(match.matchScore);

  return (
    <Card>
      <CardBody className="flex flex-col gap-4">
        <div className="flex items-start gap-4">
          <ScoreRing score={match.matchScore} />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-marigold-600" />
              <span className={cn("font-display text-base font-medium", tier.tone)}>{tier.label}</span>
            </div>
            <p className="mt-0.5 text-xs text-ink-300">
              AI-generated estimate based on your skills and this job's requirements
              {match.cached && " · cached"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => fetchMatch(true)}
            className="shrink-0 rounded-full p-1.5 text-ink-300 hover:bg-ink-50 hover:text-ink"
            aria-label="Recalculate"
            title="Recalculate"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>

        {match.strengths?.length > 0 && (
          <ul className="flex flex-col gap-1.5">
            {match.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-ink-500">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-500" />
                {s}
              </li>
            ))}
          </ul>
        )}

        {match.skillGaps?.length > 0 && (
          <ul className="flex flex-col gap-1.5">
            {match.skillGaps.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-ink-400">
                <Circle className="mt-1 h-2 w-2 shrink-0 fill-ink-200 text-ink-200" />
                {s}
              </li>
            ))}
          </ul>
        )}

        {match.sopTip && (
          <div className="flex items-start gap-2 rounded-xl bg-marigold-50 px-4 py-3">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-marigold-600" />
            <p className="text-sm text-ink-500">{match.sopTip}</p>
          </div>
        )}
      </CardBody>
    </Card>
  );
};

export default AiFitCheck;
