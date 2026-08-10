import { useContext, useState } from "react";
import axios from "axios";
import { Navigate, Link } from "react-router-dom";
import { Briefcase, Eye, EyeOff } from "lucide-react";

import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import GoogleButton from "../components/GoogleButton";
import { MomentumStripHero } from "../components/MomentumStrip";
import { SetPopupContext } from "../App";
import apiList from "../lib/apiList";
import isAuth from "../lib/isAuth";

const EMAIL_RE =
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

const Login = () => {
  const setPopup = useContext(SetPopupContext);
  const [loggedin, setLoggedin] = useState(isAuth());
  const [showPassword, setShowPassword] = useState(false);

  const [loginDetails, setLoginDetails] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({ email: "", password: "" });

  const handleInput = (key, value) => setLoginDetails({ ...loginDetails, [key]: value });

  const validateEmail = () => {
    if (loginDetails.email === "") {
      setErrors((e) => ({ ...e, email: "Email is required" }));
    } else if (!EMAIL_RE.test(loginDetails.email.toLowerCase())) {
      setErrors((e) => ({ ...e, email: "Incorrect email format" }));
    } else {
      setErrors((e) => ({ ...e, email: "" }));
    }
  };

  const handleLogin = () => {
    if (errors.email || errors.password) {
      setPopup({ open: true, severity: "error", message: "Incorrect Input" });
      return;
    }
    axios
      .post(apiList.login, loginDetails)
      .then((response) => {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("type", response.data.type);
        setLoggedin(isAuth());
        setPopup({ open: true, severity: "success", message: "Logged in successfully" });
      })
      .catch((err) => {
        setPopup({
          open: true,
          severity: "error",
          message: err.response?.data?.message || "Login failed",
        });
      });
  };

  if (loggedin) return <Navigate to="/" replace />;

  return (
    <div className="grid min-h-[93vh] w-full grid-cols-1 md:grid-cols-2">
      <div className="order-2 flex flex-col justify-center gap-8 bg-ink px-8 py-16 text-parchment md:order-1 md:px-16">
        <Briefcase className="h-8 w-8 text-marigold" />
        <h1 className="font-display text-4xl font-medium leading-tight">
          Welcome back to your pipeline
        </h1>
        <p className="max-w-sm text-parchment/70">
          Pick up right where you left off — new roles, application updates,
          and messages are waiting.
        </p>
        <MomentumStripHero activeIndex={1} className="max-w-sm" />
      </div>

      <div className="order-1 flex flex-col justify-center gap-6 px-8 py-16 md:order-2 md:px-16">
        <h2 className="font-display text-3xl font-medium text-ink">Log in</h2>

        <GoogleButton label="Continue with Google" />

        <div className="flex items-center gap-3 text-xs text-ink-300">
          <span className="h-px flex-1 bg-ink-100" />
          or log in with email
          <span className="h-px flex-1 bg-ink-100" />
        </div>

        <Input
          label="Email"
          type="email"
          value={loginDetails.email}
          onChange={(event) => handleInput("email", event.target.value)}
          onBlur={validateEmail}
          error={errors.email}
        />

        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? "text" : "password"}
            value={loginDetails.password}
            onChange={(event) => handleInput("password", event.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-9 text-ink-300 hover:text-ink"
            aria-label="Toggle password visibility"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <Button onClick={handleLogin} size="lg">
          Log in
        </Button>

        <p className="text-sm text-ink-300">
          New here?{" "}
          <Link to="/signup" className="font-medium text-ink-500 underline underline-offset-2">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
