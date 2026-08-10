import { forwardRef } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";

// Button variants for the "Ink & Ember" system.
// Rule from the design brief: Marigold = forward action, Coral = urgency/danger,
// never both solid in the same view.
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-marigold text-ink-600 hover:bg-marigold-600 active:bg-marigold-700 shadow-sm",
        secondary: "border border-ink-500 text-ink-500 bg-transparent hover:bg-ink-50",
        danger: "bg-coral text-white hover:bg-coral-600",
        success: "bg-sage text-white hover:bg-sage-600",
        ghost: "bg-transparent text-ink-500 hover:bg-ink-50",
        dark: "bg-ink text-parchment hover:bg-ink-600",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4 text-[13px]",
        lg: "h-12 px-8 text-base",
        icon: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

const Button = forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
