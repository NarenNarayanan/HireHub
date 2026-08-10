import { ArrowUp, ArrowDown } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetBody } from "./ui/sheet";
import { Checkbox } from "./ui/checkbox";
import { Slider } from "./ui/slider";
import { Select } from "./ui/select";
import { Button } from "./ui/button";

// A small "sort chip" — a checkbox that turns a field's sort on/off, with an
// asc/desc toggle button next to it. Used for salary/duration/rating sorting
// in both Home.jsx and MyJobs.jsx (previously duplicated in each file).
const SortChip = ({ label, sortKey, sort, setSort }) => {
  const entry = sort[sortKey];
  return (
    <div className="flex items-center justify-between rounded-xl border border-ink-100 px-3 py-2">
      <Checkbox
        id={`sort-${sortKey}`}
        label={label}
        checked={entry.status}
        onCheckedChange={(checked) =>
          setSort({ ...sort, [sortKey]: { ...entry, status: checked } })
        }
      />
      <button
        type="button"
        disabled={!entry.status}
        onClick={() => setSort({ ...sort, [sortKey]: { ...entry, desc: !entry.desc } })}
        className="text-ink-300 disabled:opacity-30"
        aria-label={`Toggle ${label} sort direction`}
      >
        {entry.desc ? <ArrowDown className="h-4 w-4" /> : <ArrowUp className="h-4 w-4" />}
      </button>
    </div>
  );
};

const JobFilterSheet = ({ open, onOpenChange, searchOptions, setSearchOptions, onApply }) => {
  const setSort = (sort) => setSearchOptions({ ...searchOptions, sort });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-w-2xl mx-auto rounded-t-2xl">
        <SheetHeader className="bg-ink">
          <SheetTitle>Filter jobs</SheetTitle>
        </SheetHeader>
        <SheetBody className="flex flex-col gap-6">
          <div>
            <p className="mb-2 text-sm font-medium text-ink-500">Job type</p>
            <div className="flex flex-wrap gap-4">
              <Checkbox
                id="fullTime"
                label="Full time"
                checked={searchOptions.jobType.fullTime}
                onCheckedChange={(checked) =>
                  setSearchOptions({
                    ...searchOptions,
                    jobType: { ...searchOptions.jobType, fullTime: checked },
                  })
                }
              />
              <Checkbox
                id="partTime"
                label="Part time"
                checked={searchOptions.jobType.partTime}
                onCheckedChange={(checked) =>
                  setSearchOptions({
                    ...searchOptions,
                    jobType: { ...searchOptions.jobType, partTime: checked },
                  })
                }
              />
              <Checkbox
                id="wfh"
                label="Work from home"
                checked={searchOptions.jobType.wfh}
                onCheckedChange={(checked) =>
                  setSearchOptions({
                    ...searchOptions,
                    jobType: { ...searchOptions.jobType, wfh: checked },
                  })
                }
              />
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-ink-500">
              Salary — ₹{searchOptions.salary[0] * 1000} to ₹{searchOptions.salary[1] * 1000}
            </p>
            <Slider
              min={0}
              max={100}
              step={1}
              value={searchOptions.salary}
              onValueChange={(value) => setSearchOptions({ ...searchOptions, salary: value })}
            />
          </div>

          <Select
            label="Duration"
            value={searchOptions.duration}
            onChange={(event) =>
              setSearchOptions({ ...searchOptions, duration: event.target.value })
            }
          >
            <option value="0">All</option>
            {[1, 2, 3, 4, 5, 6, 7].map((m) => (
              <option key={m} value={m}>
                {m} month{m > 1 ? "s" : ""}
              </option>
            ))}
          </Select>

          <div>
            <p className="mb-2 text-sm font-medium text-ink-500">Sort by</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <SortChip label="Salary" sortKey="salary" sort={searchOptions.sort} setSort={setSort} />
              <SortChip label="Duration" sortKey="duration" sort={searchOptions.sort} setSort={setSort} />
              <SortChip label="Rating" sortKey="rating" sort={searchOptions.sort} setSort={setSort} />
            </div>
          </div>

          <Button onClick={onApply} size="lg" className="w-full">
            Apply filters
          </Button>
        </SheetBody>
      </SheetContent>
    </Sheet>
  );
};

export default JobFilterSheet;
