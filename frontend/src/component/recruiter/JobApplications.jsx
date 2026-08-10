import { useState, useEffect, useContext, useMemo } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { Download, Users } from "lucide-react";

import { Card, CardBody } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Rating } from "../../components/ui/rating";
import { Select } from "../../components/ui/select";
import { Avatar, AvatarImage, AvatarFallback } from "../../components/ui/avatar";
import { Skeleton } from "../../components/ui/skeleton";
import EmptyState from "../../components/EmptyState";
import { SetPopupContext } from "../../App";
import apiList, { resolveFileUrl } from "../../lib/apiList";

// Statuses that put the ball back in the recruiter's court, each mapped to
// the primary/danger action that moves the application forward or ends it —
// matches the design system's rule that Marigold/Sage mean forward progress
// and Coral means a stop.
const ACTIVE_ACTIONS = {
  applied: [
    { label: "Shortlist", next: "shortlisted", variant: "primary" },
    { label: "Reject", next: "rejected", variant: "danger" },
  ],
  shortlisted: [
    { label: "Accept", next: "accepted", variant: "success" },
    { label: "Reject", next: "rejected", variant: "danger" },
  ],
};

// Three columns a recruiter actually acts on for a single job. Accepted
// candidates leave this board entirely and move to the Employees page;
// cancelled/deleted/finished applications aren't relevant here.
const COLUMNS = [
  { status: "applied", label: "Applied", dot: "bg-ink-300" },
  { status: "shortlisted", label: "Shortlisted", dot: "bg-marigold" },
  { status: "rejected", label: "Rejected", dot: "bg-coral" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first", params: ["desc=dateOfApplication"] },
  { value: "oldest", label: "Oldest first", params: ["asc=dateOfApplication"] },
  { value: "rating", label: "Highest rated", params: ["desc=jobApplicant.rating"] },
  { value: "name", label: "Name (A-Z)", params: ["asc=jobApplicant.name"] },
];

const ApplicantCard = ({ application, getData }) => {
  const setPopup = useContext(SetPopupContext);
  const [busy, setBusy] = useState(false);
  const appliedOn = new Date(application.dateOfApplication);

  const getResume = () => {
    const resume = application.jobApplicant.resume;
    if (!resume) {
      setPopup({ open: true, severity: "error", message: "No resume found" });
      return;
    }
    axios
      .get(resolveFileUrl(resume), { responseType: "blob" })
      .then((response) => {
        const file = new Blob([response.data], { type: "application/pdf" });
        window.open(URL.createObjectURL(file));
      })
      .catch(() => setPopup({ open: true, severity: "error", message: "Error" }));
  };

  const updateStatus = (status) => {
    setBusy(true);
    axios
      .put(
        `${apiList.applications}/${application._id}`,
        { status, dateOfJoining: new Date().toISOString() },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      )
      .then((response) => {
        setPopup({ open: true, severity: "success", message: response.data.message });
        getData();
      })
      .catch((err) => {
        setPopup({
          open: true,
          severity: "error",
          message: err.response?.data?.message || "Could not update status",
        });
        setBusy(false);
      });
  };

  const actions = ACTIVE_ACTIONS[application.status];
  const topSkills = application.jobApplicant.skills.slice(0, 3);

  return (
    <Card>
      <CardBody className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <Avatar size="h-11 w-11" className="shrink-0">
            <AvatarImage src={resolveFileUrl(application.jobApplicant.profile)} />
            <AvatarFallback />
          </Avatar>
          <div className="min-w-0 flex-1">
            <h4 className="truncate font-display text-base font-medium text-ink">
              {application.jobApplicant.name}
            </h4>
            <Rating
              value={application.jobApplicant.rating !== -1 ? application.jobApplicant.rating : null}
              readOnly
              size="h-3 w-3"
            />
          </div>
        </div>

        <p className="font-mono text-xs text-ink-300">Applied {appliedOn.toLocaleDateString()}</p>

        {application.sop && (
          <p className="line-clamp-2 text-xs text-ink-400">{application.sop}</p>
        )}

        {topSkills.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {topSkills.map((skill) => (
              <Badge key={skill} variant="neutral" className="px-2 py-0.5 text-[11px]">
                {skill}
              </Badge>
            ))}
            {application.jobApplicant.skills.length > 3 && (
              <Badge variant="outline" className="px-2 py-0.5 text-[11px]">
                +{application.jobApplicant.skills.length - 3}
              </Badge>
            )}
          </div>
        )}

        <div className="mt-1 flex gap-2">
          <Button variant="dark" size="sm" onClick={getResume} className="shrink-0" aria-label="Download resume">
            <Download className="h-3.5 w-3.5" />
          </Button>
          {actions ? (
            actions.map((action) => (
              <Button
                key={action.next}
                size="sm"
                variant={action.variant}
                disabled={busy}
                onClick={() => updateStatus(action.next)}
                className="flex-1"
              >
                {action.label}
              </Button>
            ))
          ) : (
            <span className="flex flex-1 items-center justify-center text-xs text-ink-300">
              No further action
            </span>
          )}
        </div>
      </CardBody>
    </Card>
  );
};

const ColumnSkeleton = () => (
  <div className="flex flex-col gap-3">
    {Array.from({ length: 2 }).map((_, i) => (
      <Card key={i}>
        <CardBody className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Skeleton className="h-11 w-11 rounded-full" />
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-9 w-full" />
        </CardBody>
      </Card>
    ))}
  </div>
);

const JobApplications = () => {
  const setPopup = useContext(SetPopupContext);
  const { jobId } = useParams();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    getData();
  }, [sort]);

  const getData = () => {
    setLoading(true);
    const sortParams = SORT_OPTIONS.find((s) => s.value === sort).params;
    const address = `${apiList.applicants}?jobId=${jobId}&${sortParams.join("&")}`;

    axios
      .get(address, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } })
      .then((response) => setApplications(response.data))
      .catch((err) => {
        setApplications([]);
        if (err.response?.status !== 404) {
          setPopup({
            open: true,
            severity: "error",
            message: err.response?.data?.message || "Error",
          });
        }
      })
      .finally(() => setLoading(false));
  };

  const columns = useMemo(() => {
    const grouped = {};
    COLUMNS.forEach((c) => (grouped[c.status] = []));
    applications.forEach((app) => {
      if (grouped[app.status]) grouped[app.status].push(app);
    });
    return grouped;
  }, [applications]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-medium text-ink">Applications</h1>
        <div className="w-48">
          <Select value={sort} onChange={(event) => setSort(event.target.value)}>
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {!loading && applications.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No applications yet"
          description="Once applicants apply to this job, they'll show up here sorted into Applied, Shortlisted, and Rejected."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {COLUMNS.map((col) => (
            <div key={col.status} className="flex flex-col gap-3">
              <div className="flex items-center gap-2 rounded-xl bg-ink-50 px-3 py-2">
                <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                <span className="text-sm font-semibold text-ink">{col.label}</span>
                <span className="ml-auto font-mono text-xs text-ink-300">
                  {loading ? "…" : columns[col.status].length}
                </span>
              </div>

              {loading ? (
                <ColumnSkeleton />
              ) : columns[col.status].length === 0 ? (
                <p className="rounded-xl border border-dashed border-ink-100 px-3 py-6 text-center text-xs text-ink-300">
                  Nothing here
                </p>
              ) : (
                columns[col.status].map((app) => (
                  <ApplicantCard key={app._id} application={app} getData={getData} />
                ))
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobApplications;
