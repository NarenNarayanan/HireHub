import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { FileText, UserRound, ExternalLink } from "lucide-react";
import { Card, CardBody } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { TagInput } from "../components/ui/tag-input";
import { Avatar, AvatarImage, AvatarFallback } from "../components/ui/avatar";
import FileUpload from "../components/FileUpload";
import EducationFields from "../components/EducationFields";
import { SetPopupContext } from "../App";
import apiList, { resolveFileUrl } from "../lib/apiList";
import SKILLS_LIST from "../lib/skillsList";

const ProfileSkeleton = () => (
  <Card>
    <CardBody className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-16 w-16 rounded-full" />
        <Skeleton className="h-9 w-56" />
      </div>
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-11 w-full" />
    </CardBody>
  </Card>
);

const Profile = () => {
  const setPopup = useContext(SetPopupContext);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileDetails, setProfileDetails] = useState({
    name: "",
    education: [],
    skills: [],
    resume: "",
    profile: "",
  });
  const [education, setEducation] = useState([
    { institutionName: "", startYear: "", endYear: "" },
  ]);

  const handleInput = (key, value) => setProfileDetails({ ...profileDetails, [key]: value });

  useEffect(() => {
    getData();
  }, []);

  const getData = () => {
    axios
      .get(apiList.user, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } })
      .then((response) => {
        setProfileDetails(response.data);
        if (response.data.education.length > 0) {
          setEducation(
            response.data.education.map((edu) => ({
              institutionName: edu.institutionName || "",
              startYear: edu.startYear || "",
              endYear: edu.endYear || "",
            }))
          );
        }
      })
      .catch(() => setPopup({ open: true, severity: "error", message: "Error" }))
      .finally(() => setLoading(false));
  };

  const handleUpdate = () => {
    setSaving(true);
    const updatedDetails = {
      ...profileDetails,
      education: education
        .filter((obj) => obj.institutionName.trim() !== "")
        .map((obj) => {
          const clean = { ...obj };
          if (clean.endYear === "") delete clean.endYear;
          return clean;
        }),
    };

    axios
      .put(apiList.user, updatedDetails, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then((response) => {
        setPopup({ open: true, severity: "success", message: response.data.message });
        getData();
      })
      .catch((err) => {
        setPopup({
          open: true,
          severity: "error",
          message: err.response?.data?.message || "Could not update",
        });
      })
      .finally(() => setSaving(false));
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-12">
      <h1 className="font-display text-3xl font-medium text-ink">Profile</h1>

      {loading ? (
        <ProfileSkeleton />
      ) : (
        <Card>
          <CardBody className="flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <Avatar size="h-16 w-16">
                <AvatarImage src={resolveFileUrl(profileDetails.profile)} />
                <AvatarFallback />
              </Avatar>
              <div className="flex-1">
                <Input
                  label="Name"
                  value={profileDetails.name}
                  onChange={(event) => handleInput("name", event.target.value)}
                />
              </div>
            </div>

            <EducationFields education={education} setEducation={setEducation} />

            <TagInput
              label="Skills"
              helperText="Click a suggestion, or type something niche and press enter"
              value={profileDetails.skills}
              suggestions={SKILLS_LIST}
              onAdd={(chip) =>
                setProfileDetails({ ...profileDetails, skills: [...profileDetails.skills, chip] })
              }
              onDelete={(_, index) => {
                const skills = [...profileDetails.skills];
                skills.splice(index, 1);
                setProfileDetails({ ...profileDetails, skills });
              }}
            />

            <div className="flex flex-col gap-2">
              <FileUpload
                label="Resume (.pdf)"
                icon={<FileText className="h-4 w-4" />}
                uploadTo={apiList.uploadResume}
                handleInput={handleInput}
                identifier="resume"
              />
              {profileDetails.resume && (
                <a
                  href={resolveFileUrl(profileDetails.resume)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-fit items-center gap-1 text-xs text-ink-400 underline underline-offset-2 hover:text-ink"
                >
                  View current resume <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            <FileUpload
              label="Profile photo (.jpg/.png)"
              icon={<UserRound className="h-4 w-4" />}
              uploadTo={apiList.uploadProfileImage}
              handleInput={handleInput}
              identifier="profile"
            />

            <Button onClick={handleUpdate} disabled={saving} size="lg" className="self-start">
              {saving ? "Saving…" : "Update details"}
            </Button>
          </CardBody>
        </Card>
      )}
    </div>
  );
};

export default Profile;
