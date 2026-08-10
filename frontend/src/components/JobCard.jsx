import { Card, CardBody } from "./ui/card";
import { Badge } from "./ui/badge";
import { Rating } from "./ui/rating";
import { formatINR } from "../lib/utils";

// Shared presentational shell for a job listing, used by both the applicant
// browse view (Home.jsx) and the recruiter's own-jobs view (MyJobs.jsx).
// Each caller supplies its own `actions` (Apply button vs. manage buttons).
const JobCard = ({ job, metaExtra, actions }) => (
  <Card>
    <CardBody className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex flex-1 flex-col gap-2">
        <h3 className="font-display text-xl font-medium text-ink">{job.title}</h3>
        <Rating value={job.rating !== -1 ? job.rating : null} readOnly size="h-4 w-4" />

        <dl className="grid grid-cols-1 gap-x-6 gap-y-1 text-sm text-ink-400 sm:grid-cols-2">
          <div>
            Role <span className="font-mono text-ink">{job.jobType}</span>
          </div>
          <div>
            Salary <span className="font-mono text-ink">{formatINR(job.salary)}/mo</span>
          </div>
          <div>
            Duration{" "}
            <span className="font-mono text-ink">
              {job.duration !== 0 ? `${job.duration} mo` : "Flexible"}
            </span>
          </div>
          {job.recruiter && (
            <div>
              Posted by <span className="text-ink">{job.recruiter.name}</span>
            </div>
          )}
          {metaExtra}
        </dl>

        <div className="mt-1 flex flex-wrap gap-1.5">
          {job.skillsets.map((skill) => (
            <Badge key={skill} variant="neutral">
              {skill}
            </Badge>
          ))}
        </div>
      </div>

      <div className="flex w-full shrink-0 flex-col gap-2 sm:w-44">{actions}</div>
    </CardBody>
  </Card>
);

export default JobCard;
