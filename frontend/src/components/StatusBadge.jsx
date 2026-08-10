import { cn } from "../lib/utils";

// Per the design brief: Applied = Slate, Shortlisted = Marigold,
// Interview = Coral outline (unused by this API but kept for completeness),
// Offer/Accepted = Sage, Rejected = Slate strikethrough (respectful, not alarm).
const STYLES = {
  applied: "bg-ink-50 text-ink-400 border border-ink-100",
  shortlisted: "bg-marigold-100 text-marigold-700",
  accepted: "bg-sage-100 text-sage-600",
  finished: "bg-sage-100 text-sage-600",
  rejected: "bg-ink-50 text-ink-300 line-through",
  cancelled: "bg-ink-50 text-ink-300 line-through",
  deleted: "bg-ink-50 text-ink-300 line-through",
};

const StatusBadge = ({ status, className }) => (
  <span
    className={cn(
      "inline-flex items-center rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wide",
      STYLES[status] || STYLES.applied,
      className
    )}
  >
    {status}
  </span>
);

export default StatusBadge;
