import { useState, useEffect, useContext, useMemo } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Inbox } from "lucide-react";
import { Card, CardBody } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Rating } from "../components/ui/rating";
import { Dialog, DialogContent, DialogTitle } from "../components/ui/dialog";
import StatusBadge from "../components/StatusBadge";
import { MomentumStripCompact } from "../components/MomentumStrip";
import ApplicationTileSkeleton from "../components/ApplicationTileSkeleton";
import EmptyState from "../components/EmptyState";
import { SetPopupContext } from "../App";
import apiList from "../lib/apiList";
import { formatINR, cn } from "../lib/utils";

const RateJobDialog = ({ application, open, onOpenChange }) => {
  const setPopup = useContext(SetPopupContext);
  const [rating, setRating] = useState(application.job.rating);

  const submit = () => {
    axios
      .put(
        apiList.rating,
        { rating, jobId: application.job._id },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      )
      .then(() => {
        setPopup({ open: true, severity: "success", message: "Rating updated successfully" });
        onOpenChange(false);
      })
      .catch((err) => {
        setPopup({
          open: true,
          severity: "error",
          message: err.response?.data?.message || "Could not rate",
        });
        onOpenChange(false);
      });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex flex-col items-center gap-6">
        <DialogTitle>Rate this job</DialogTitle>
        <Rating value={rating === -1 ? null : rating} onChange={setRating} size="h-8 w-8" />
        <Button onClick={submit}>Submit rating</Button>
      </DialogContent>
    </Dialog>
  );
};

const ApplicationTile = ({ application }) => {
  const [ratingOpen, setRatingOpen] = useState(false);
  const appliedOn = new Date(application.dateOfApplication);
  const joinedOn = new Date(application.dateOfJoining);
  const canRate = application.status === "accepted" || application.status === "finished";

  return (
    <Card>
      <CardBody className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-1 flex-col gap-2">
          <h3 className="font-display text-xl font-medium text-ink">{application.job.title}</h3>
          <MomentumStripCompact status={application.status} />
          <dl className="grid grid-cols-1 gap-x-6 gap-y-1 text-sm text-ink-400 sm:grid-cols-2">
            <div>
              Posted by <span className="text-ink">{application.recruiter.name}</span>
            </div>
            <div>
              Role <span className="font-mono text-ink">{application.job.jobType}</span>
            </div>
            <div>
              Salary <span className="font-mono text-ink">{formatINR(application.job.salary)}/mo</span>
            </div>
            <div>
              Applied <span className="font-mono text-ink">{appliedOn.toLocaleDateString()}</span>
            </div>
            {canRate && (
              <div>
                Joined <span className="font-mono text-ink">{joinedOn.toLocaleDateString()}</span>
              </div>
            )}
          </dl>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {application.job.skillsets.map((skill) => (
              <Badge key={skill}>{skill}</Badge>
            ))}
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-col items-start gap-2 sm:w-40 sm:items-end">
          <StatusBadge status={application.status} />
          {canRate && (
            <Button variant="secondary" size="sm" onClick={() => setRatingOpen(true)}>
              Rate job
            </Button>
          )}
        </div>
      </CardBody>
      {ratingOpen && (
        <RateJobDialog application={application} open={ratingOpen} onOpenChange={setRatingOpen} />
      )}
    </Card>
  );
};

// Tabs group the seven raw backend statuses into buckets that actually
// mean something to the applicant looking at their own tracker.
const TABS = [
  { key: "all", label: "All", statuses: null },
  { key: "active", label: "Active", statuses: ["applied", "shortlisted"] },
  { key: "accepted", label: "Accepted", statuses: ["accepted", "finished"] },
  { key: "closed", label: "Closed", statuses: ["rejected", "cancelled", "deleted"] },
];

const Applications = () => {
  const setPopup = useContext(SetPopupContext);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");

  useEffect(() => {
    getData();
  }, []);

  const getData = () => {
    setLoading(true);
    axios
      .get(apiList.applications, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } })
      .then((response) => setApplications(response.data))
      .catch(() => setPopup({ open: true, severity: "error", message: "Error" }))
      .finally(() => setLoading(false));
  };

  const tabCounts = useMemo(() => {
    const counts = {};
    TABS.forEach((t) => {
      counts[t.key] = t.statuses
        ? applications.filter((a) => t.statuses.includes(a.status)).length
        : applications.length;
    });
    return counts;
  }, [applications]);

  const visible = useMemo(() => {
    const activeTab = TABS.find((t) => t.key === tab);
    if (!activeTab.statuses) return applications;
    return applications.filter((a) => activeTab.statuses.includes(a.status));
  }, [applications, tab]);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-6 py-12">
      <h1 className="font-display text-3xl font-medium text-ink">Applications</h1>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors",
              tab === t.key
                ? "bg-ink text-parchment"
                : "border border-ink-100 text-ink-400 hover:bg-ink-50"
            )}
          >
            {t.label}
            <span className="ml-1.5 font-mono text-xs opacity-70">{tabCounts[t.key]}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => <ApplicationTileSkeleton key={i} />)
        ) : applications.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="Nothing here yet"
            description="Browse open roles to start your pipeline — every application you submit shows up here."
            action={
              <Button asChild>
                <Link to="/home">Browse jobs</Link>
              </Button>
            }
          />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={`No ${TABS.find((t) => t.key === tab).label.toLowerCase()} applications`}
            description="Try a different tab, or check back once there's an update."
          />
        ) : (
          visible.map((obj) => <ApplicationTile key={obj._id} application={obj} />)
        )}
      </div>
    </div>
  );
};

export default Applications;
