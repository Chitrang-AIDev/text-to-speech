import { useRef, useState } from "react";

export default function FileUploader({ apiBase, onTextExtracted, onError }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [fileLabel, setFileLabel] = useState("");

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    onError("");
    setUploading(true);
    setFileLabel(file.name);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`${apiBase}/api/extract-text`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Failed to extract text from file.");
      }

      onTextExtracted(data);
    } catch (err) {
      setFileLabel("");
      onError(err.message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs">
      <div>
        <span className="font-semibold text-slate-700">Import Document: </span>
        <span className="text-slate-500">
          {uploading
            ? `Extracting ${fileLabel}...`
            : fileLabel
            ? `Loaded: ${fileLabel}`
            : ".TXT, .PDF, or .DOCX (max 5 MB)"}
        </span>
      </div>

      <label className="rounded-md bg-white border border-slate-300 px-3 py-1 font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
        {uploading ? "Reading..." : "Upload File"}
        <input
          ref={inputRef}
          type="file"
          accept=".txt,.pdf,.docx"
          onChange={handleFileChange}
          disabled={uploading}
          className="hidden"
        />
      </label>
    </div>
  );
}
