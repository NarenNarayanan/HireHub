import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";

// A right-side slide-in panel, used instead of centered modals for job
// detail / apply flows so the list behind it stays visible for context
// (see design brief: "keeps context of the list visible").
const Sheet = DialogPrimitive.Root;
const SheetTrigger = DialogPrimitive.Trigger;

const sideClasses = {
  right:
    "inset-y-0 right-0 h-full w-full sm:max-w-lg data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right",
  bottom:
    "inset-x-0 bottom-0 max-h-[85vh] w-full rounded-t-2xl data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom",
};

const SheetContent = ({ className, children, side = "right", ...props }) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in data-[state=closed]:animate-out data-[state=closed]:fade-out" />
    <DialogPrimitive.Content
      className={cn(
        "fixed z-50 flex flex-col overflow-hidden bg-parchment shadow-card-hover",
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:duration-200 data-[state=open]:duration-300",
        sideClasses[side],
        className
      )}
      {...props}
    >
      <DialogPrimitive.Close className="absolute right-4 top-4 z-10 rounded-full bg-white/80 p-1.5 text-ink-400 hover:bg-white hover:text-ink">
        <X className="h-4 w-4" />
      </DialogPrimitive.Close>
      {children}
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
);

const SheetHeader = ({ className, ...props }) => (
  <div className={cn("shrink-0 bg-ink px-8 py-8 text-parchment", className)} {...props} />
);

const SheetTitle = ({ className, ...props }) => (
  <DialogPrimitive.Title
    className={cn("font-display text-2xl font-medium", className)}
    {...props}
  />
);

const SheetBody = ({ className, ...props }) => (
  <div className={cn("flex-1 overflow-y-auto px-8 py-6", className)} {...props} />
);

// Stays pinned below the scrolling body — used for a primary action (like
// Apply) that should never require scrolling to reach on a small screen.
const SheetFooter = ({ className, ...props }) => (
  <div
    className={cn(
      "shrink-0 border-t border-ink-100 bg-parchment px-8 py-4",
      className
    )}
    {...props}
  />
);

export { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetBody, SheetFooter };
