import { forwardRef, useId } from "react";
import { cn } from "../../lib/utils";

const Textarea = forwardRef(
  (
    { className, label, helperText, wordCount, maxWords, id, ...props },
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
        <textarea
          id={inputId}
          ref={ref}
          className={cn(
            "w-full rounded-xl border border-ink-100 bg-white px-4 py-3 text-[15px] text-ink placeholder:text-ink-300 transition-colors resize-none",
            "focus:border-marigold focus:ring-2 focus:ring-marigold-100 focus:outline-none",
            className
          )}
          {...props}
        />
        <div className="flex items-center justify-between">
          {helperText && (
            <span className="text-xs text-ink-300">{helperText}</span>
          )}
          {typeof maxWords === "number" && (
            <span className="ml-auto font-mono text-xs text-ink-300">
              {wordCount}/{maxWords} words
            </span>
          )}
        </div>
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };
