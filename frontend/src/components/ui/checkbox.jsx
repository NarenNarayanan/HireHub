import { forwardRef } from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import { cn } from "../../lib/utils";

const Checkbox = forwardRef(({ className, label, id, ...props }, ref) => (
  <div className="flex items-center gap-2">
    <CheckboxPrimitive.Root
      id={id}
      ref={ref}
      className={cn(
        "h-5 w-5 shrink-0 rounded-md border border-ink-200 bg-white data-[state=checked]:bg-marigold data-[state=checked]:border-marigold transition-colors",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center text-ink-600">
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
    {label && (
      <label htmlFor={id} className="text-sm text-ink-500 select-none cursor-pointer">
        {label}
      </label>
    )}
  </div>
));
Checkbox.displayName = "Checkbox";

export { Checkbox };
