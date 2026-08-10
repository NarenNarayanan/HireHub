import { Clock } from "lucide-react";
import { Card, CardBody } from "./ui/card";
import { Badge } from "./ui/badge";
import { Rating } from "./ui/rating";
import { Button } from "./ui/button";
import { formatINR, daysUntil } from "../lib/utils";

const MAX_VISIBLE_SKILLS = 4;

// The landing page's discovery grid needs a vertical tile (title -> meta ->
// skills -> action, stacked) rather than the horizontal row used on the
// dashboard lists (JobCard.jsx), since it has to hold up in a 3-column grid
// per the design brief.
const JobGridCard = ({ job, onApply, applyDisabled }) => {
  const daysLeft = daysUntil(job.deadline);
  const urgent = daysLeft <= 3;
  const visibleSkills = job.skillsets.slice(0, MAX_VISIBLE_SKILLS);
  const extraSkills = job.skillsets.length - visibleSkills.length;

  return (
    <Card className="flex h-full flex-col animate-fade-up">
      <CardBody className="flex flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-medium leading-snug text-ink">
            {job.title}
          </h3>
          <Badge
            variant={urgent ? "coral" : "outline"}
            className="shrink-0 gap-1 whitespace-nowrap"
          >
            <Clock className="h-3 w-3" />
            {daysLeft > 0 ? `${daysLeft}d left` : "Closing"}
          </Badge>
        </div>

        <Rating value={job.rating !== -1 ? job.rating : null} readOnly size="h-3.5 w-3.5" />

        <p className="text-sm text-ink-400">
          {job.recruiter?.name && (
            <>
              Posted by <span className="text-ink">{job.recruiter.name}</span>
            </>
          )}
        </p>

        <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-ink-400">
          <div>
            Role
            <div className="font-mono text-[13px] text-ink">{job.jobType}</div>
          </div>
          <div>
            Salary
            <div className="font-mono text-[13px] text-ink">{formatINR(job.salary)}/mo</div>
          </div>
          <div>
            Duration
            <div className="font-mono text-[13px] text-ink">
              {job.duration !== 0 ? `${job.duration} mo` : "Flexible"}
            </div>
          </div>
          <div>
            Positions
            <div className="font-mono text-[13px] text-ink">{job.maxPositions}</div>
          </div>
        </dl>

        <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
          {visibleSkills.map((skill) => (
            <Badge key={skill} variant="neutral">
              {skill}
            </Badge>
          ))}
          {extraSkills > 0 && <Badge variant="outline">+{extraSkills} more</Badge>}
        </div>

        <Button disabled={applyDisabled} onClick={onApply} className="mt-3 w-full">
          {applyDisabled ? "Recruiters can't apply" : "View & apply"}
        </Button>
      </CardBody>
    </Card>
  );
};

export default JobGridCard;
