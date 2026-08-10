import { useContext, useState } from "react";
import axios from "axios";
import { Upload } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "../lib/utils";
import { SetPopupContext } from "../App";

// Replaces lib/FileUploadInput.js (same behavior: pick a file, upload it to
// `uploadTo`, then hand the returned URL back via handleInput/identifier).
const FileUpload = ({ label, icon, uploadTo, handleInput, identifier, className }) => {
  const setPopup = useContext(SetPopupContext);
  const [file, setFile] = useState(null);
  const [uploadPercentage, setUploadPercentage] = useState(0);

  const handleUpload = () => {
    const data = new FormData();
    data.append("file", file);
    axios
      .post(uploadTo, data, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (progressEvent) => {
          setUploadPercentage(
            Math.round((progressEvent.loaded * 100) / progressEvent.total)
          );
        },
      })
      .then((response) => {
        handleInput(identifier, response.data.url);
        setPopup({ open: true, severity: "success", message: response.data.message });
      })
      .catch((err) => {
        setPopup({
          open: true,
          severity: "error",
          message: err.response?.statusText || "Upload failed",
        });
      });
  };

  return (
    <div className={cn("flex flex-col gap-2 w-full", className)}>
      {label && <label className="text-sm font-medium text-ink-500">{label}</label>}
      <div className="flex items-center gap-2">
        <label className="flex h-11 flex-1 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-ink-200 bg-white px-4 text-sm text-ink-400 hover:border-marigold hover:text-ink-500">
          {icon}
          <span className="truncate">{file ? file.name : "Choose a file"}</span>
          <input
            type="file"
            className="hidden"
            onChange={(event) => {
              setUploadPercentage(0);
              setFile(event.target.files[0]);
            }}
          />
        </label>
        <Button
          type="button"
          variant="dark"
          size="icon"
          disabled={!file}
          onClick={handleUpload}
          aria-label="Upload"
        >
          <Upload className="h-4 w-4" />
        </Button>
      </div>
      {uploadPercentage > 0 && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
          <div
            className="h-full rounded-full bg-marigold transition-all"
            style={{ width: `${uploadPercentage}%` }}
          />
        </div>
      )}
    </div>
  );
};

export default FileUpload;
