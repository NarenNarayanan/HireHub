import { cn } from "../../lib/utils";

// Pulsing placeholder block, used to build skeleton loading states so a
// slow network shows "content is coming" instead of a blank page.
const Skeleton = ({ className, ...props }) => (
  <div
    className={cn("animate-pulse rounded-lg bg-ink-100", className)}
    {...props}
  />
);

export { Skeleton };
