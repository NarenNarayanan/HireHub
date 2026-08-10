import { Input } from "./ui/input";
import { Button } from "./ui/button";

// Shared by Signup.js and Profile.js — replaces the duplicated
// MultifieldInput that used to live separately in each file.
const EducationFields = ({ education, setEducation }) => (
  <div className="flex flex-col gap-4">
    {education.map((edu, key) => (
      <div key={key} className="grid grid-cols-1 gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <Input
          label={`Institution #${key + 1}`}
          value={edu.institutionName}
          onChange={(event) => {
            const next = [...education];
            next[key].institutionName = event.target.value;
            setEducation(next);
          }}
        />
        <Input
          label="Start year"
          type="number"
          value={edu.startYear}
          onChange={(event) => {
            const next = [...education];
            next[key].startYear = event.target.value;
            setEducation(next);
          }}
        />
        <Input
          label="End year"
          type="number"
          value={edu.endYear}
          onChange={(event) => {
            const next = [...education];
            next[key].endYear = event.target.value;
            setEducation(next);
          }}
        />
      </div>
    ))}
    <Button
      type="button"
      variant="secondary"
      size="sm"
      className="self-start"
      onClick={() =>
        setEducation([...education, { institutionName: "", startYear: "", endYear: "" }])
      }
    >
      + Add another institution
    </Button>
  </div>
);

export default EducationFields;
