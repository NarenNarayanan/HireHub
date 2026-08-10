import { cn } from "../lib/utils";

const EmptyState = ({ icon: Icon, title, description, action, className }) => (
  <div
    className={cn(
      "flex flex-col items-center gap-3 rounded-2xl border border-dashed border-ink-200 px-6 py-16 text-center",
      className
    )}
  >
    {Icon && (
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-marigold-100">
        <Icon className="h-6 w-6 text-marigold-700" />
      </div>
    )}
    <h3 className="font-display text-lg font-medium text-ink">{title}</h3>
    {description && <p className="max-w-sm text-sm text-ink-400">{description}</p>}
    {action && <div className="mt-2">{action}</div>}
  </div>
);

export default EmptyState;
