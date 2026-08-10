import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
  {
    variants: {
      variant: {
        neutral: "bg-ink-50 text-ink-500 border border-ink-100",
        marigold: "bg-marigold-100 text-marigold-700",
        coral: "bg-coral-100 text-coral-600",
        sage: "bg-sage-100 text-sage-600",
        outline: "border border-ink-200 text-ink-400",
      },
    },
    defaultVariants: { variant: "neutral" },
  }
);

function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
