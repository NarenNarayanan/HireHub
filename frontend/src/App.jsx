import { createContext, useState, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";

import Welcome, { ErrorPage } from "./component/Welcome";
import Navbar from "./component/Navbar";
import Login from "./component/Login";
import Logout from "./component/Logout";
import Signup from "./component/Signup";
import OAuthCallback from "./component/OAuthCallback";
import Onboarding from "./component/Onboarding";
import Home from "./component/Home";
import Applications from "./component/Applications";
import Profile from "./component/Profile";
import CreateJobs from "./component/recruiter/CreateJobs";
import MyJobs from "./component/recruiter/MyJobs";
import JobApplications from "./component/recruiter/JobApplications";
import AcceptedApplicants from "./component/recruiter/AcceptedApplicants";
import RecruiterProfile from "./component/recruiter/Profile";
import MessagePopup from "./lib/MessagePopup";
import isAuth, { userType } from "./lib/isAuth";

// recharts is a genuinely heavy dependency (~400KB) that only one page
// (recruiter analytics) needs - code-splitting it out keeps it from
// bloating the initial bundle every other user has to download.
const Analytics = lazy(() => import("./component/recruiter/Analytics"));

export const SetPopupContext = createContext();

// react-router v6 no longer supports wrapping children in a <Route render>
// prop the way v5's PrivateRoute did — the idiomatic v6 pattern is a layout
// route whose element renders either <Outlet /> (continue to the nested
// route) or a <Navigate /> redirect.
//
// A Google account can be authenticated (has a token) but not yet have a
// role (application never told us recruiter vs. applicant) - every page
// behind here assumes a profile document already exists, so those accounts
// get routed to /onboarding instead until that's settled.
const PrivateRoute = () => {
  if (!isAuth()) return <Navigate to="/login" replace />;
  if (!userType()) return <Navigate to="/onboarding" replace />;
  return <Outlet />;
};

function App() {
  const [popup, setPopup] = useState({
    open: false,
    severity: "",
    message: "",
  });

  return (
    <BrowserRouter>
      <SetPopupContext.Provider value={setPopup}>
        <div className="flex min-h-screen w-full flex-col bg-parchment">
          <Navbar />
          <main className="flex-1 pt-16">
            <Routes>
              <Route path="/" element={<Welcome />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/logout" element={<Logout />} />
              <Route path="/oauth/callback" element={<OAuthCallback />} />
              <Route path="/onboarding" element={<Onboarding />} />

              <Route element={<PrivateRoute />}>
                <Route path="/home" element={<Home />} />
                <Route path="/applications" element={<Applications />} />
                <Route
                  path="/profile"
                  element={userType() === "recruiter" ? <RecruiterProfile /> : <Profile />}
                />
                <Route path="/addjob" element={<CreateJobs />} />
                <Route path="/myjobs" element={<MyJobs />} />
                <Route path="/job/applications/:jobId" element={<JobApplications />} />
                <Route path="/employees" element={<AcceptedApplicants />} />
                <Route
                  path="/analytics"
                  element={
                    <Suspense fallback={<div className="px-6 py-12 text-center text-ink-300">Loading…</div>}>
                      <Analytics />
                    </Suspense>
                  }
                />
              </Route>

              <Route path="*" element={<ErrorPage />} />
            </Routes>
          </main>
        </div>
        <MessagePopup
          open={popup.open}
          setOpen={(status) => setPopup({ ...popup, open: status })}
          severity={popup.severity}
          message={popup.message}
        />
      </SetPopupContext.Provider>
    </BrowserRouter>
  );
}

export default App;
