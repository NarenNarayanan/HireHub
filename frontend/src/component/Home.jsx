import { useState, useEffect, useContext, useMemo } from "react";
import axios from "axios";
import { Search, SlidersHorizontal, SearchX, Clock } from "lucide-react";

import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { Badge } from "../components/ui/badge";
import { Rating } from "../components/ui/rating";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetBody, SheetFooter } from "../components/ui/sheet";
import JobGridCard from "../components/JobGridCard";
import JobGridCardSkeleton from "../components/JobGridCardSkeleton";
import JobFilterSheet from "../components/JobFilterSheet";
import EmptyState from "../components/EmptyState";
import AiFitCheck from "../components/AiFitCheck";
import { SetPopupContext } from "../App";
import apiList from "../lib/apiList";
import { userType } from "../lib/isAuth";
import { formatINR, daysUntil } from "../lib/utils";

const countWords = (text) => text.split(" ").filter((n) => n !== "").length;

// This doubles as the "job detail" view — full meta up top, apply form
// below — rather than a bare apply form, since the job model has no
// separate long-form description to show on its own.
const ApplySheet = ({ job, open, onOpenChange }) => {
  const setPopup = useContext(SetPopupContext);
  const [sop, setSop] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const daysLeft = daysUntil(job.deadline);
  const expired = daysLeft <= 0;

  const handleApply = () => {
    setSubmitting(true);
    axios
      .post(
        `${apiList.jobs}/${job._id}/applications`,
        { sop },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      )
      .then((response) => {
        setPopup({ open: true, severity: "success", message: response.data.message });
        setSop("");
        onOpenChange(false);
      })
      .catch((err) => {
        setPopup({
          open: true,
          severity: "error",
          message: err.response?.data?.message || "Could not apply",
        });
      })
      .finally(() => setSubmitting(false));
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <div className="flex items-start justify-between gap-3">
            <SheetTitle>{job.title}</SheetTitle>
            <Badge
              variant={expired || daysLeft <= 3 ? "coral" : "outline"}
              className="shrink-0 gap-1 whitespace-nowrap border-parchment/30 text-parchment"
            >
              <Clock className="h-3 w-3" />
              {expired ? "Closed" : `${daysLeft}d left`}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-parchment/70">Posted by {job.recruiter.name}</p>
          <Rating value={job.rating !== -1 ? job.rating : null} readOnly size="h-4 w-4" />
        </SheetHeader>
        <SheetBody className="flex flex-col gap-6">
          <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-ink-100 bg-white p-4 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-ink-300">Role</dt>
              <dd className="font-mono text-ink">{job.jobType}</dd>
            </div>
            <div>
              <dt className="text-ink-300">Salary</dt>
              <dd className="font-mono text-ink">{formatINR(job.salary)}/mo</dd>
            </div>
            <div>
              <dt className="text-ink-300">Duration</dt>
              <dd className="font-mono text-ink">
                {job.duration !== 0 ? `${job.duration} mo` : "Flexible"}
              </dd>
            </div>
            <div>
              <dt className="text-ink-300">Deadline</dt>
              <dd className="font-mono text-ink">{new Date(job.deadline).toLocaleDateString()}</dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-1.5">
            {job.skillsets.map((skill) => (
              <Badge key={skill}>{skill}</Badge>
            ))}
          </div>

          {expired ? (
            <p className="rounded-xl bg-coral-50 px-4 py-3 text-sm text-coral-600">
              This job's application deadline has passed, so it's no longer accepting
              applications.
            </p>
          ) : (
            <>
              <AiFitCheck jobId={job._id} />

              <Textarea
                label="Statement of purpose (up to 250 words)"
                rows={10}
                value={sop}
                wordCount={countWords(sop)}
                maxWords={250}
                onChange={(event) => {
                  if (countWords(event.target.value) <= 250) setSop(event.target.value);
                }}
              />
            </>
          )}
        </SheetBody>
        {!expired && (
          <SheetFooter>
            <Button onClick={handleApply} disabled={submitting} size="lg" className="w-full">
              {submitting ? "Submitting…" : "Submit application"}
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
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

const SKELETON_COUNT = 6;

const Home = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errored, setErrored] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [applyJob, setApplyJob] = useState(null);
  const [searchOptions, setSearchOptions] = useState(defaultSearchOptions);
  const setPopup = useContext(SetPopupContext);
  const isRecruiter = userType() === "recruiter";

  useEffect(() => {
    getData();
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (searchOptions.jobType.fullTime) count++;
    if (searchOptions.jobType.partTime) count++;
    if (searchOptions.jobType.wfh) count++;
    if (searchOptions.salary[0] !== 0 || searchOptions.salary[1] !== 100) count++;
    if (searchOptions.duration !== "0") count++;
    count += Object.values(searchOptions.sort).filter((s) => s.status).length;
    return count;
  }, [searchOptions]);

  const getData = () => {
    setLoading(true);
    setErrored(false);

    let params = [];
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
      .then((response) => {
        setJobs(response.data.filter((job) => new Date(job.deadline) > new Date()));
      })
      .catch(() => {
        setErrored(true);
        setPopup({ open: true, severity: "error", message: "Couldn't load jobs" });
      })
      .finally(() => setLoading(false));
  };

  const hasActiveSearch = searchOptions.query !== "" || activeFilterCount > 0;

  return (
    <div className="w-full">
      <section className="flex flex-col items-center gap-6 bg-ink px-6 py-16 text-center text-parchment">
        <h1 className="font-display text-4xl font-medium">Find your next role</h1>
        <div className="flex w-full max-w-xl flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex-1">
            <Input
              placeholder="Search jobs by title"
              value={searchOptions.query}
              onChange={(event) => setSearchOptions({ ...searchOptions, query: event.target.value })}
              onKeyDown={(event) => event.key === "Enter" && getData()}
              className="bg-white"
            />
          </div>
          <div className="flex gap-2">
            <Button size="icon" onClick={getData} aria-label="Search" className="shrink-0">
              <Search className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="relative shrink-0 border-parchment/40 text-parchment hover:bg-white/10"
              onClick={() => setFilterOpen(true)}
              aria-label="Open filters"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {activeFilterCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-marigold font-mono text-[11px] font-semibold text-ink-600">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-10">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
              <JobGridCardSkeleton key={i} />
            ))}
          </div>
        ) : jobs.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <JobGridCard
                key={job._id}
                job={job}
                applyDisabled={isRecruiter}
                onApply={() => setApplyJob(job)}
              />
            ))}
          </div>
        ) : errored ? (
          <EmptyState
            icon={SearchX}
            title="Couldn't load jobs"
            description="Something went wrong reaching the server. Try again in a moment."
            action={<Button onClick={getData}>Retry</Button>}
          />
        ) : hasActiveSearch ? (
          <EmptyState
            icon={SearchX}
            title="No jobs match those filters"
            description="Try widening your salary range or clearing a filter or two."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setSearchOptions(defaultSearchOptions);
                  setTimeout(getData, 0);
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={SearchX}
            title="No open roles right now"
            description="Check back soon — new postings show up here as soon as recruiters add them."
          />
        )}
      </section>

      {applyJob && (
        <ApplySheet job={applyJob} open={!!applyJob} onOpenChange={(o) => !o && setApplyJob(null)} />
      )}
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

export default Home;
