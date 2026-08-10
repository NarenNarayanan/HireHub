import { forwardRef } from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { User } from "lucide-react";
import { cn } from "../../lib/utils";

const Avatar = forwardRef(({ className, size = "h-16 w-16", ...props }, ref) => (
  <AvatarPrimitive.Root
    ref={ref}
    className={cn(
      "relative flex shrink-0 overflow-hidden rounded-full border border-ink-100 bg-ink-50",
      size,
      className
    )}
    {...props}
  />
));
Avatar.displayName = "Avatar";

const AvatarImage = forwardRef((props, ref) => (
  <AvatarPrimitive.Image ref={ref} className="h-full w-full object-cover" {...props} />
));
AvatarImage.displayName = "AvatarImage";

const AvatarFallback = forwardRef(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn("flex h-full w-full items-center justify-center text-ink-300", className)}
    {...props}
  >
    <User className="h-1/2 w-1/2" />
  </AvatarPrimitive.Fallback>
));
AvatarFallback.displayName = "AvatarFallback";

export { Avatar, AvatarImage, AvatarFallback };
