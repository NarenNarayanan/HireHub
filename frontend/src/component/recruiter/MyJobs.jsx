import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { Search, SlidersHorizontal, Briefcase } from "lucide-react";

import { Input } from "../../components/ui/input";
import { Select } from "../../components/ui/select";
import { Button } from "../../components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "../../components/ui/dialog";
import { TagInput } from "../../components/ui/tag-input";
import JobCard from "../../components/JobCard";
import JobCardSkeleton from "../../components/JobCardSkeleton";
import JobFilterSheet from "../../components/JobFilterSheet";
import EmptyState from "../../components/EmptyState";
import { SetPopupContext } from "../../App";
import apiList from "../../lib/apiList";
import SKILLS_LIST from "../../lib/skillsList";

const EditJobDialog = ({ job, open, onOpenChange, refresh }) => {
  const setPopup = useContext(SetPopupContext);
  const [jobDetails, setJobDetails] = useState(job);
  const handleInput = (key, value) => setJobDetails({ ...jobDetails, [key]: value });

  const handleUpdate = () => {
    axios
      .put(`${apiList.jobs}/${job._id}`, jobDetails, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then((response) => {
        setPopup({ open: true, severity: "success", message: response.data.message });
        refresh();
        onOpenChange(false);
      })
      .catch((err) => {
        setPopup({
          open: true,
          severity: "error",
          message: err.response?.data?.message || "Could not update job",
        });
        onOpenChange(false);
      });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col gap-4 overflow-y-auto">
        <DialogTitle>Edit job</DialogTitle>
        <Input label="Title" value={jobDetails.title} onChange={(e) => handleInput("title", e.target.value)} />
        <TagInput
          label="Skills"
          value={jobDetails.skillsets}
          suggestions={SKILLS_LIST}
          onAdd={(chip) => setJobDetails({ ...jobDetails, skillsets: [...jobDetails.skillsets, chip] })}
          onDelete={(_, i) => {
            const skillsets = [...jobDetails.skillsets];
            skillsets.splice(i, 1);
            setJobDetails({ ...jobDetails, skillsets });
          }}
        />
        <Select label="Job type" value={jobDetails.jobType} onChange={(e) => handleInput("jobType", e.target.value)}>
          <option value="Full Time">Full Time</option>
          <option value="Part Time">Part Time</option>
          <option value="Work From Home">Work From Home</option>
        </Select>
        <Input
          label="Salary"
          type="number"
          value={jobDetails.salary}
          onChange={(e) => handleInput("salary", e.target.value)}
        />
        <Input
          label="Positions available"
          type="number"
          value={jobDetails.maxPositions}
          onChange={(e) => handleInput("maxPositions", e.target.value)}
        />
        <Input
          label="Maximum number of applicants"
          type="number"
          value={jobDetails.maxApplicants}
          onChange={(e) => handleInput("maxApplicants", e.target.value)}
        />
        <Button onClick={handleUpdate}>Save changes</Button>
      </DialogContent>
    </Dialog>
  );
};

const JobTile = ({ job, getData }) => {
  const navigate = useNavigate();
  const setPopup = useContext(SetPopupContext);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const handleDelete = () => {
    axios
      .delete(`${apiList.jobs}/${job._id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then((response) => {
        setPopup({ open: true, severity: "success", message: response.data.message });
        getData();
        setConfirmOpen(false);
      })
      .catch((err) => {
        setPopup({
          open: true,
          severity: "error",
          message: err.response?.data?.message || "Could not delete job",
        });
        setConfirmOpen(false);
      });
  };

  return (
    <>
      <JobCard
        job={job}
        metaExtra={
          <div>
            Applicants{" "}
            <span className="font-mono text-ink">
              {job.maxApplicants}
            </span>{" "}
            · Positions <span className="font-mono text-ink">{job.maxPositions}</span>
          </div>
        }
        actions={
          <>
            <Button size="sm" onClick={() => navigate(`/job/applications/${job._id}`)}>
              View applications
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setEditOpen(true)}>
              Edit
            </Button>
            <Button size="sm" variant="danger" onClick={() => setConfirmOpen(true)}>
              Delete
            </Button>
          </>
        }
      />

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="flex flex-col gap-4">
          <DialogTitle>Delete "{job.title}"?</DialogTitle>
          <p className="text-sm text-ink-400">This can't be undone.</p>
          <div className="flex gap-2">
            <Button variant="danger" onClick={handleDelete}>
              Delete
            </Button>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {editOpen && (
        <EditJobDialog job={job} open={editOpen} onOpenChange={setEditOpen} refresh={getData} />
      )}
    </>
  );
};

const defaultSearchOptions = {
  query: "",
  jobType: { fullTime: false, partTime: false, wfh: false },
  salary: [0, 100],
  duration: "0",
  sort: {
    salary: { status: false, desc: false },
    duration: { status: false, desc: false },
    rating: { status: false, desc: false },
  },
};

const MyJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);
  const [searchOptions, setSearchOptions] = useState(defaultSearchOptions);
  const setPopup = useContext(SetPopupContext);

  useEffect(() => {
    getData();
  }, []);

  const getData = () => {
    setLoading(true);
    // Without this, GET /api/jobs returns every recruiter's jobs, not just
    // this recruiter's own postings (see apiRoutes.js: `if (user.type ===
    // "recruiter" && query.myjobs) filters.userId = user._id`).
    let params = [`myjobs=1`];
    if (searchOptions.query !== "") params.push(`q=${searchOptions.query}`);
    if (searchOptions.jobType.fullTime) params.push(`jobType=Full%20Time`);
    if (searchOptions.jobType.partTime) params.push(`jobType=Part%20Time`);
    if (searchOptions.jobType.wfh) params.push(`jobType=Work%20From%20Home`);
    if (searchOptions.salary[0] !== 0) params.push(`salaryMin=${searchOptions.salary[0] * 1000}`);
    if (searchOptions.salary[1] !== 100) params.push(`salaryMax=${searchOptions.salary[1] * 1000}`);
    if (searchOptions.duration !== "0") params.push(`duration=${searchOptions.duration}`);

    const asc = [], desc = [];
    Object.keys(searchOptions.sort).forEach((key) => {
      const item = searchOptions.sort[key];
      if (item.status) (item.desc ? desc : asc).push(`${item.desc ? "desc" : "asc"}=${key}`);
    });
    params = [...params, ...asc, ...desc];

    const address = params.length ? `${apiList.jobs}?${params.join("&")}` : apiList.jobs;

    axios
      .get(address, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } })
      .then((response) => setJobs(response.data))
      .catch(() => setPopup({ open: true, severity: "error", message: "Error" }))
      .finally(() => setLoading(false));
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-medium text-ink">My jobs</h1>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Search my jobs"
            value={searchOptions.query}
            onChange={(event) => setSearchOptions({ ...searchOptions, query: event.target.value })}
            onKeyDown={(event) => event.key === "Enter" && getData()}
          />
          <Button size="icon" onClick={getData} aria-label="Search">
            <Search className="h-4 w-4" />
          </Button>
          <Button variant="secondary" size="icon" onClick={() => setFilterOpen(true)} aria-label="Filter">
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => <JobCardSkeleton key={i} />)
        ) : jobs.length > 0 ? (
          jobs.map((job) => <JobTile key={job._id} job={job} getData={getData} />)
        ) : (
          <EmptyState
            icon={Briefcase}
            title="You haven't posted any jobs yet"
            description="Once you post a role, it'll show up here for you to manage — edit, review applicants, or take it down."
            action={
              <Button asChild>
                <Link to="/addjob">Post a job</Link>
              </Button>
            }
          />
        )}
      </div>

      <JobFilterSheet
        open={filterOpen}
        onOpenChange={setFilterOpen}
        searchOptions={searchOptions}
        setSearchOptions={setSearchOptions}
        onApply={() => {
          getData();
          setFilterOpen(false);
        }}
      />
    </div>
  );
};

export default MyJobs;
