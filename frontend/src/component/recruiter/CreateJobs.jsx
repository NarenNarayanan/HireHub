import { useContext, useState } from "react";
import axios from "axios";
import { Card, CardBody } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Select } from "../../components/ui/select";
import { Button } from "../../components/ui/button";
import { TagInput } from "../../components/ui/tag-input";
import { SetPopupContext } from "../../App";
import apiList from "../../lib/apiList";
import SKILLS_LIST from "../../lib/skillsList";

const emptyJob = () => ({
  title: "",
  maxApplicants: 100,
  maxPositions: 30,
  deadline: new Date(new Date().getTime() + 10 * 24 * 60 * 60 * 1000)
    .toISOString()
    .substr(0, 16),
  skillsets: [],
  jobType: "Full Time",
  duration: 0,
  salary: 0,
});

const CreateJobs = () => {
  const setPopup = useContext(SetPopupContext);
  const [jobDetails, setJobDetails] = useState(emptyJob());

  const handleInput = (key, value) => setJobDetails({ ...jobDetails, [key]: value });

  const handleCreate = () => {
    axios
      .post(apiList.jobs, jobDetails, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then((response) => {
        setPopup({ open: true, severity: "success", message: response.data.message });
        setJobDetails(emptyJob());
      })
      .catch((err) => {
        setPopup({
          open: true,
          severity: "error",
          message: err.response?.data?.message || "Could not create job",
        });
      });
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-6 py-12">
      <h1 className="font-display text-3xl font-medium text-ink">Add job</h1>
      <Card>
        <CardBody className="flex flex-col gap-6">
          <Input
            label="Title"
            value={jobDetails.title}
            onChange={(event) => handleInput("title", event.target.value)}
          />

          <TagInput
            label="Skills"
            helperText="Click a suggestion, or type something niche and press enter"
            value={jobDetails.skillsets}
            suggestions={SKILLS_LIST}
            onAdd={(chip) =>
              setJobDetails({ ...jobDetails, skillsets: [...jobDetails.skillsets, chip] })
            }
            onDelete={(_, index) => {
              const skillsets = [...jobDetails.skillsets];
              skillsets.splice(index, 1);
              setJobDetails({ ...jobDetails, skillsets });
            }}
          />

          <Select
            label="Job type"
            value={jobDetails.jobType}
            onChange={(event) => handleInput("jobType", event.target.value)}
          >
            <option value="Full Time">Full Time</option>
            <option value="Part Time">Part Time</option>
            <option value="Work From Home">Work From Home</option>
          </Select>

          <Select
            label="Duration"
            value={jobDetails.duration}
            onChange={(event) => handleInput("duration", Number(event.target.value))}
          >
            <option value={0}>Flexible</option>
            {[1, 2, 3, 4, 5, 6].map((m) => (
              <option key={m} value={m}>
                {m} Month{m > 1 ? "s" : ""}
              </option>
            ))}
          </Select>

          <Input
            label="Salary"
            type="number"
            min={0}
            value={jobDetails.salary}
            onChange={(event) => handleInput("salary", event.target.value)}
          />

          <Input
            label="Application deadline"
            type="datetime-local"
            value={jobDetails.deadline}
            onChange={(event) => handleInput("deadline", event.target.value)}
          />

          <Input
            label="Maximum number of applicants"
            type="number"
            min={1}
            value={jobDetails.maxApplicants}
            onChange={(event) => handleInput("maxApplicants", event.target.value)}
          />

          <Input
            label="Positions available"
            type="number"
            min={1}
            value={jobDetails.maxPositions}
            onChange={(event) => handleInput("maxPositions", event.target.value)}
          />

          <Button onClick={handleCreate} size="lg" className="self-start">
            Create job
          </Button>
        </CardBody>
      </Card>
    </div>
  );
};

export default CreateJobs;
