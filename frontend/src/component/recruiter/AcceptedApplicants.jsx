import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { Download, Users } from "lucide-react";

import { Card, CardBody } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Rating } from "../../components/ui/rating";
import { Avatar, AvatarImage, AvatarFallback } from "../../components/ui/avatar";
import { Dialog, DialogContent, DialogTitle } from "../../components/ui/dialog";
import { Skeleton } from "../../components/ui/skeleton";
import EmptyState from "../../components/EmptyState";
import { SetPopupContext } from "../../App";
import apiList, { resolveFileUrl } from "../../lib/apiList";

const RateApplicantDialog = ({ application, open, onOpenChange, refresh }) => {
  const setPopup = useContext(SetPopupContext);
  const [rating, setRating] = useState(
    application.jobApplicant.rating !== -1 ? application.jobApplicant.rating : null
  );

  const submit = () => {
    axios
      .put(
        apiList.rating,
        { rating, applicantId: application.jobApplicant.userId },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      )
      .then((response) => {
        setPopup({ open: true, severity: "success", message: response.data.message });
        refresh();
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
        <DialogTitle>Rate {application.jobApplicant.name}</DialogTitle>
        <Rating value={rating} onChange={setRating} size="h-8 w-8" />
        <Button onClick={submit}>Submit rating</Button>
      </DialogContent>
    </Dialog>
  );
};

const EndJobDialog = ({ application, open, onOpenChange, refresh }) => {
  const setPopup = useContext(SetPopupContext);

  const confirm = () => {
    axios
      .put(
        `${apiList.applications}/${application._id}`,
        { status: "finished", dateOfJoining: new Date().toISOString() },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      )
      .then((response) => {
        setPopup({ open: true, severity: "success", message: response.data.message });
        refresh();
        onOpenChange(false);
      })
      .catch((err) => {
        setPopup({
          open: true,
          severity: "error",
          message: err.response?.data?.message || "Could not update",
        });
        onOpenChange(false);
      });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex flex-col gap-4">
        <DialogTitle>Mark this position as finished?</DialogTitle>
        <p className="text-sm text-ink-400">
          {application.jobApplicant.name} will move to "finished" for {application.job.title}.
        </p>
        <div className="flex gap-2">
          <Button variant="success" onClick={confirm}>
            Confirm
          </Button>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const ApplicantTile = ({ application, getData }) => {
  const setPopup = useContext(SetPopupContext);
  const appliedOn = new Date(application.dateOfApplication);
  const [rateOpen, setRateOpen] = useState(false);
  const [endJobOpen, setEndJobOpen] = useState(false);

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

  return (
    <Card>
      <CardBody className="flex flex-col gap-6 sm:flex-row">
        <Avatar size="h-16 w-16" className="shrink-0">
          <AvatarImage src={resolveFileUrl(application.jobApplicant.profile)} />
          <AvatarFallback />
        </Avatar>

        <div className="flex flex-1 flex-col gap-2">
          <h3 className="font-display text-xl font-medium text-ink">
            {application.jobApplicant.name}
          </h3>
          <Rating value={application.jobApplicant.rating !== -1 ? application.jobApplicant.rating : null} readOnly size="h-4 w-4" />
          <p className="text-sm text-ink-400">
            Job <span className="text-ink">{application.job.title}</span> · Role{" "}
            <span className="font-mono text-ink">{application.job.jobType}</span>
          </p>
          <p className="text-sm text-ink-400">
            Applied <span className="font-mono text-ink">{appliedOn.toLocaleDateString()}</span>
          </p>
          <p className="text-sm text-ink-400">
            SOP: {application.sop !== "" ? application.sop : "Not submitted"}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {application.jobApplicant.skills.map((skill) => (
              <Badge key={skill}>{skill}</Badge>
            ))}
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-2 sm:w-48">
          <Button variant="dark" size="sm" onClick={getResume}>
            <Download className="mr-1 h-3.5 w-3.5" /> Resume
          </Button>
          <Button variant="success" size="sm" onClick={() => setEndJobOpen(true)}>
            End job
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setRateOpen(true)}>
            Rate applicant
          </Button>
        </div>
      </CardBody>

      {rateOpen && (
        <RateApplicantDialog application={application} open={rateOpen} onOpenChange={setRateOpen} refresh={getData} />
      )}
      {endJobOpen && (
        <EndJobDialog application={application} open={endJobOpen} onOpenChange={setEndJobOpen} refresh={getData} />
      )}
    </Card>
  );
};

const AcceptedApplicants = () => {
  const setPopup = useContext(SetPopupContext);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getData();
  }, []);

  const getData = () => {
    setLoading(true);
    axios
      .get(`${apiList.applicants}?status=accepted`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then((response) => setApplications(response.data))
      .catch((err) => {
        setApplications([]);
        // The API responds 404 "No applicants found" for a genuinely empty
        // result, which isn't an error worth alarming the recruiter over —
        // the empty state below already communicates that clearly.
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

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-6 py-12">
      <h1 className="font-display text-3xl font-medium text-ink">Employees</h1>
      <div className="flex flex-col gap-4">
        {loading ? (
          Array.from({ length: 2 }).map((_, i) => (
            <Card key={i}>
              <CardBody className="flex gap-6 sm:flex-row">
                <Skeleton className="h-16 w-16 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-3">
                  <Skeleton className="h-6 w-1/3" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </CardBody>
            </Card>
          ))
        ) : applications.length > 0 ? (
          applications.map((obj) => (
            <ApplicantTile key={obj._id} application={obj} getData={getData} />
          ))
        ) : (
          <EmptyState
            icon={Users}
            title="No current employees yet"
            description="Accept an applicant on one of your job postings and they'll show up here."
          />
        )}
      </div>
    </div>
  );
};

export default AcceptedApplicants;
