import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "../../lib/utils";

// Replaces @material-ui/lab's <Rating>. value of -1 or null/undefined means
// "not yet rated" and renders all stars empty.
const Rating = ({ value, onChange, readOnly = false, size = "h-6 w-6" }) => {
  const [hover, setHover] = useState(null);
  const display = hover ?? (value && value > 0 ? value : 0);

  return (
    <div className="flex items-center gap-0.5" role={readOnly ? undefined : "radiogroup"}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          onClick={() => onChange && onChange(star)}
          onMouseEnter={() => !readOnly && setHover(star)}
          onMouseLeave={() => !readOnly && setHover(null)}
          className={cn(
            "transition-transform",
            !readOnly && "cursor-pointer hover:scale-110"
          )}
          aria-label={`${star} star`}
        >
          <Star
            className={cn(
              size,
              star <= display ? "fill-marigold text-marigold" : "fill-transparent text-ink-200"
            )}
          />
        </button>
      ))}
    </div>
  );
};

export { Rating };
