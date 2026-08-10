import { cn } from "../../lib/utils";

const Card = ({ className, ...props }) => (
  <div
    className={cn(
      "rounded-2xl border border-ink-100 bg-white shadow-card transition-shadow hover:shadow-card-hover",
      className
    )}
    {...props}
  />
);

const CardBody = ({ className, ...props }) => (
  <div className={cn("p-6", className)} {...props} />
);

export { Card, CardBody };
