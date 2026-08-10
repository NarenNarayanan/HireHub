import { useContext, useEffect, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { SetPopupContext } from "../App";

// Google can't return JSON to a full-page redirect, so the backend sends
// the browser here with the JWT (and role, if this Google account already
// has one) in the query string instead. This page's only job is to move
// those into localStorage and then get out of the way.
const OAuthCallback = () => {
  const setPopup = useContext(SetPopupContext);
  const [searchParams] = useSearchParams();
  const [target, setTarget] = useState(null);

  useEffect(() => {
    const token = searchParams.get("token");
    const type = searchParams.get("type") || "";
    const error = searchParams.get("error");

    if (error || !token) {
      setPopup({
        open: true,
        severity: "error",
        message: "Google sign-in failed. Please try again.",
      });
      setTarget("/login");
      return;
    }

    localStorage.setItem("token", token);

    if (type) {
      // Existing account that already picked a role - behaves like a
      // normal login from here.
      localStorage.setItem("type", type);
      setTarget("/");
    } else {
      // Brand-new Google account - Google never told us recruiter vs.
      // applicant, so that has to be chosen before anything else works.
      setTarget("/onboarding");
    }
  }, [searchParams, setPopup]);

  if (target) return <Navigate to={target} replace />;

  return (
    <div className="flex min-h-[70vh] w-full items-center justify-center">
      <p className="text-sm text-ink-300">Finishing sign-in…</p>
    </div>
  );
};

export default OAuthCallback;
