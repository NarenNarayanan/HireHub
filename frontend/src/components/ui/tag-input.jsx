import { useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";

// Replaces the unmaintained MUI-v4-era "material-ui-chip-input" package.
// Press Enter to add a tag, click the x to remove one.
//
// Passing `suggestions` (a flat array of strings) turns this into an
// autocomplete: as you type, matching options appear below the input and
// clicking one adds it immediately - no need to type the whole word or
// remember exact spelling/casing. Free text you don't find in the list
// still works via Enter, so this never blocks adding something niche that
// isn't in the suggestion set.
const TagInput = ({
  label,
  helperText,
  value = [],
  onAdd,
  onDelete,
  suggestions,
  className,
}) => {
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef(null);

  const filtered = useMemo(() => {
    if (!suggestions || draft.trim() === "") return [];
    const q = draft.trim().toLowerCase();
    const already = new Set(value.map((v) => v.toLowerCase()));
    return suggestions
      .filter((s) => !already.has(s.toLowerCase()) && s.toLowerCase().includes(q))
      .slice(0, 8);
  }, [suggestions, draft, value]);

  const add = (chip) => {
    const trimmed = chip.trim();
    if (trimmed) onAdd(trimmed);
    setDraft("");
    setOpen(false);
    setActiveIndex(-1);
  };

  const commit = () => add(draft);

  return (
    <div className={cn("flex flex-col gap-1.5 w-full", className)}>
      {label && <label className="text-sm font-medium text-ink-500">{label}</label>}
      <div className="relative">
        <div className="flex min-h-11 w-full flex-wrap items-center gap-2 rounded-xl border border-ink-100 bg-white px-3 py-2 focus-within:border-marigold focus-within:ring-2 focus-within:ring-marigold-100">
          {value.map((tag, i) => (
            <span
              key={`${tag}-${i}`}
              className="inline-flex items-center gap-1 rounded-full bg-marigold-100 px-3 py-1 text-xs font-medium text-marigold-700"
            >
              {tag}
              <button
                type="button"
                onClick={() => onDelete(tag, i)}
                className="rounded-full hover:bg-marigold-400/30"
                aria-label={`Remove ${tag}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setOpen(true);
              setActiveIndex(-1);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (open && filtered.length > 0 && activeIndex >= 0) {
                  add(filtered[activeIndex]);
                } else {
                  commit();
                }
              } else if (e.key === "ArrowDown" && filtered.length > 0) {
                e.preventDefault();
                setOpen(true);
                setActiveIndex((i) => (i + 1) % filtered.length);
              } else if (e.key === "ArrowUp" && filtered.length > 0) {
                e.preventDefault();
                setActiveIndex((i) => (i <= 0 ? filtered.length - 1 : i - 1));
              } else if (e.key === "Escape") {
                setOpen(false);
                setActiveIndex(-1);
              } else if (e.key === "Backspace" && draft === "" && value.length > 0) {
                onDelete(value[value.length - 1], value.length - 1);
              }
            }}
            onBlur={() => {
              // Let a suggestion's onMouseDown fire first (it calls
              // preventDefault so this blur doesn't race it), then commit
              // whatever free text is left as a custom tag.
              window.setTimeout(() => {
                setOpen(false);
                commit();
              }, 100);
            }}
            placeholder={
              value.length === 0
                ? suggestions
                  ? "Start typing a skill…"
                  : "Type and press enter"
                : ""
            }
            className="min-w-[120px] flex-1 border-none bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-300"
          />
        </div>

        {suggestions && open && filtered.length > 0 && (
          <ul className="absolute z-10 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-ink-100 bg-white py-1 shadow-card-hover">
            {filtered.map((option, i) => (
              <li key={option}>
                <button
                  type="button"
                  // preventDefault keeps focus on the text input so the
                  // onBlur handler above doesn't fire and race this click.
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    add(option);
                    inputRef.current?.focus();
                  }}
                  className={cn(
                    "block w-full px-3 py-2 text-left text-sm text-ink hover:bg-marigold-100",
                    i === activeIndex && "bg-marigold-100"
                  )}
                >
                  {option}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {helperText && <span className="text-xs text-ink-300">{helperText}</span>}
    </div>
  );
};

export { TagInput };
