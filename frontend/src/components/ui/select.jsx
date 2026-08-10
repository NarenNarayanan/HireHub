import { forwardRef, useId } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";

// A styled native <select>. Using the native element (rather than a Radix
// listbox) keeps mobile behavior free and correct, which matters more here
// than custom dropdown styling.
const Select = forwardRef(({ className, label, id, children, ...props }, ref) => {
  const autoId = useId();
  const selectId = id || autoId;
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-ink-500">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          ref={ref}
          className={cn(
            "h-11 w-full appearance-none rounded-xl border border-ink-100 bg-white px-4 pr-10 text-[15px] text-ink transition-colors",
            "focus:border-marigold focus:ring-2 focus:ring-marigold-100 focus:outline-none",
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
      </div>
    </div>
  );
});
Select.displayName = "Select";

export { Select };
