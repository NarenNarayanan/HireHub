import { useContext, useState } from "react";
import axios from "axios";
import { Navigate, Link } from "react-router-dom";
import { Briefcase } from "lucide-react";

import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import { Button } from "../components/ui/button";
import GoogleButton from "../components/GoogleButton";
import { MomentumStripHero } from "../components/MomentumStrip";
import { SetPopupContext } from "../App";
import apiList from "../lib/apiList";
import isAuth from "../lib/isAuth";

const EMAIL_RE =
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

const Signup = () => {
  const setPopup = useContext(SetPopupContext);
  const [loggedin, setLoggedin] = useState(isAuth());
  // Only true right after this form successfully creates an account - sends
  // the person straight into "finish your profile" instead of the homepage,
  // since a brand-new account has no education/skills/resume yet.
  const [justSignedUp, setJustSignedUp] = useState(false);

  const [signupDetails, setSignupDetails] = useState({
    type: "applicant",
    email: "",
    password: "",
    name: "",
  });

  const [errors, setErrors] = useState({ email: "", password: "", name: "" });

  const handleInput = (key, value) => setSignupDetails({ ...signupDetails, [key]: value });

  const validate = () => {
    const next = { ...errors };
    next.name = signupDetails.name === "" ? "Name is required" : "";
    next.password =
      signupDetails.password === ""
        ? "Password is required"
        : signupDetails.password.length < 6
        ? "Password must be at least 6 characters"
        : "";
    if (signupDetails.email === "") {
      next.email = "Email is required";
    } else if (!EMAIL_RE.test(signupDetails.email.toLowerCase())) {
      next.email = "Incorrect email format";
    } else {
      next.email = "";
    }
    setErrors(next);
    return !next.name && !next.password && !next.email;
  };

  const submit = () => {
    if (!validate()) {
      setPopup({ open: true, severity: "error", message: "Incorrect Input" });
      return;
    }

    axios
      .post(apiList.signup, signupDetails)
      .then((response) => {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("type", response.data.type);
        setLoggedin(isAuth());
        setJustSignedUp(true);
        setPopup({
          open: true,
          severity: "success",
          message: "Account created — let's finish setting up your profile",
        });
      })
      .catch((err) => {
        setPopup({
          open: true,
          severity: "error",
          message: err.response?.data?.message || "Signup failed",
        });
      });
  };

  // A brand-new account goes straight to the profile page to fill in
  // education/skills/resume (applicant) or bio/contact (recruiter) -
  // signup itself only ever asked for the bare minimum.
  if (justSignedUp) return <Navigate to="/profile" replace />;
  if (loggedin) return <Navigate to="/" replace />;

  return (
    <div className="grid min-h-[93vh] w-full grid-cols-1 md:grid-cols-2">
      <div className="order-2 flex flex-col justify-center gap-8 bg-ink px-8 py-16 text-parchment md:order-1 md:px-16">
        <Briefcase className="h-8 w-8 text-marigold" />
        <h1 className="font-display text-4xl font-medium leading-tight">
          Start your pipeline
        </h1>
        <p className="max-w-sm text-parchment/70">
          Whether you're hiring or applying, everything from first click to
          signed offer lives in one place.
        </p>
        <MomentumStripHero activeIndex={0} className="max-w-sm" />
      </div>

      <div className="order-1 flex flex-col gap-6 px-8 py-16 md:order-2 md:px-16">
        <h2 className="font-display text-3xl font-medium text-ink">Sign up</h2>

        <GoogleButton label="Sign up with Google" />

        <div className="flex items-center gap-3 text-xs text-ink-300">
          <span className="h-px flex-1 bg-ink-100" />
          or sign up with email
          <span className="h-px flex-1 bg-ink-100" />
        </div>

        <Select
          label="I am a"
          value={signupDetails.type}
          onChange={(event) => handleInput("type", event.target.value)}
        >
          <option value="applicant">Applicant</option>
          <option value="recruiter">Recruiter</option>
        </Select>

        <Input
          label="Name"
          value={signupDetails.name}
          onChange={(event) => handleInput("name", event.target.value)}
          error={errors.name}
        />

        <Input
          label="Email"
          type="email"
          value={signupDetails.email}
          onChange={(event) => handleInput("email", event.target.value)}
          error={errors.email}
        />

        <Input
          label="Password"
          type="password"
          value={signupDetails.password}
          onChange={(event) => handleInput("password", event.target.value)}
          error={errors.password}
        />

        <Button onClick={submit} size="lg">
          Sign up
        </Button>

        <p className="text-xs text-ink-300">
          You'll fill in education, skills, and a resume right after — this
          part is just to get you an account.
        </p>

        <p className="text-sm text-ink-300">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-ink-500 underline underline-offset-2">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
