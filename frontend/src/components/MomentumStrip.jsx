import { cn } from "../lib/utils";

const STAGES = ["Applied", "Shortlisted", "Interview", "Offer"];

// Maps a backend application status onto one of the four pipeline stages.
// "interview" isn't a real backend status (the API's real stages are
// applied/shortlisted/accepted/finished/rejected/cancelled) so accepted and
// finished both read as reaching "Offer", and rejected/cancelled are shown
// as a stalled strip rather than forced onto the happy path.
export function statusToStageIndex(status) {
  switch (status) {
    case "applied":
      return 0;
    case "shortlisted":
      return 1;
    case "accepted":
    case "finished":
      return 3;
    default:
      return -1; // rejected / cancelled / deleted
  }
}

// The large, animated hero version.
export function MomentumStripHero({ activeIndex = 1, className }) {
  return (
    <div className={cn("w-full", className)}>
      <div className="relative flex items-center justify-between">
        <div className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2 bg-ink-400/40" />
        <div
          className="absolute left-0 top-1/2 h-[3px] -translate-y-1/2 bg-marigold transition-all duration-1000 ease-out"
          style={{
            width: `${(activeIndex / (STAGES.length - 1)) * 100}%`,
          }}
        />
        {STAGES.map((stage, i) => (
          <div key={stage} className="relative z-10 flex flex-col items-center gap-3">
            <div
              className={cn(
                "flex h-4 w-4 items-center justify-center rounded-full border-2 transition-colors duration-700",
                i <= activeIndex
                  ? "border-marigold bg-marigold"
                  : "border-ink-400/50 bg-ink-500"
              )}
            />
            <span
              className={cn(
                "font-mono text-xs uppercase tracking-wide",
                i <= activeIndex ? "text-marigold-100" : "text-ink-300"
              )}
            >
              {stage}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// The compact inline version used on applicant dashboard cards.
export function MomentumStripCompact({ status, className }) {
  const activeIndex = statusToStageIndex(status);
  const stalled = activeIndex === -1;

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      {STAGES.map((stage, i) => (
        <div key={stage} className="group relative flex items-center">
          <div
            className={cn(
              "h-2 w-2 rounded-full transition-colors",
              stalled
                ? "bg-ink-100"
                : i <= activeIndex
                ? "bg-marigold"
                : "bg-ink-100"
            )}
            title={stage}
          />
          {i < STAGES.length - 1 && (
            <div
              className={cn(
                "h-[2px] w-4",
                !stalled && i < activeIndex ? "bg-marigold" : "bg-ink-100"
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}
