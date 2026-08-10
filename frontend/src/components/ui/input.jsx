import { forwardRef, useId } from "react";
import { cn } from "../../lib/utils";

// Labeled text input. Wraps a native <input> with a floating-ish label above
// it (simpler and more robust across browsers than MUI's animated label).
const Input = forwardRef(
  (
    { className, label, error, helperText, type = "text", id, ...props },
    ref
  ) => {
    const autoId = useId();
    const inputId = id || autoId;
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-ink-500"
          >
            {label}
          </label>
        )}
        <input
          id={inputId}
          type={type}
          ref={ref}
          className={cn(
            "h-11 w-full rounded-xl border bg-white px-4 text-[15px] text-ink placeholder:text-ink-300 transition-colors",
            "border-ink-100 focus:border-marigold focus:ring-2 focus:ring-marigold-100 focus:outline-none",
            error && "border-coral focus:border-coral focus:ring-coral-100",
            className
          )}
          {...props}
        />
        {(helperText || error) && (
          <span
            className={cn(
              "text-xs",
              error ? "text-coral-600" : "text-ink-300"
            )}
          >
            {typeof error === "string" ? error : helperText}
          </span>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };
