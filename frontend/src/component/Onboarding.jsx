import { useContext, useState } from "react";
import axios from "axios";
import { Navigate } from "react-router-dom";
import { Briefcase } from "lucide-react";

import { Card, CardBody } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import { Button } from "../components/ui/button";
import { SetPopupContext } from "../App";
import apiList from "../lib/apiList";
import isAuth from "../lib/isAuth";

const Onboarding = () => {
  const setPopup = useContext(SetPopupContext);
  const [type, setType] = useState("applicant");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  // Someone without a token at all shouldn't be here; someone who somehow
  // already has a role can skip straight past this page.
  if (!isAuth()) return <Navigate to="/login" replace />;
  if (done) return <Navigate to="/profile" replace />;

  const submit = () => {
    if (name.trim() === "") {
      setError("Name is required");
      return;
    }
    setError("");
    setSaving(true);

    axios
      .post(
        apiList.completeProfile,
        { type, name: name.trim() },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      )
      .then((response) => {
        localStorage.setItem("type", response.data.type);
        setDone(true);
      })
      .catch((err) => {
        setPopup({
          open: true,
          severity: "error",
          message: err.response?.data?.message || "Could not finish setting up your account",
        });
      })
      .finally(() => setSaving(false));
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center gap-6 px-6 py-16">
      <div className="flex flex-col items-center gap-3 text-center">
        <Briefcase className="h-8 w-8 text-marigold" />
        <h1 className="font-display text-2xl font-medium text-ink">One last thing</h1>
        <p className="text-sm text-ink-300">
          Tell us a couple of things and you're in — everything else can be
          filled in on your profile whenever you like.
        </p>
      </div>

      <Card>
        <CardBody className="flex flex-col gap-5">
          <Select label="I am a" value={type} onChange={(event) => setType(event.target.value)}>
            <option value="applicant">Applicant</option>
            <option value="recruiter">Recruiter</option>
          </Select>

          <Input
            label="Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={error}
          />

          <Button onClick={submit} disabled={saving} size="lg">
            {saving ? "Setting up…" : "Continue"}
          </Button>
        </CardBody>
      </Card>
    </div>
  );
};

export default Onboarding;
