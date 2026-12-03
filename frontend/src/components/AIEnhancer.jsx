import { useState } from "react";

const MODES = [
  { id: "grammar", label: "Fix Grammar" },
  { id: "summarize", label: "Summarize" },
  { id: "conversational", label: "Conversational" },
];

export default function AIEnhancer({ text, apiBase, onEnhanced, onError }) {
  const [activeMode, setActiveMode] = useState("");

  const handleEnhance = async (mode) => {
    onError("");
    if (!text.trim()) {
      onError("Enter or upload text before using AI Enhancement.");
      return;
    }

    setActiveMode(mode);
    try {
      const res = await fetch(`${apiBase}/api/enhance-text`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, mode }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "AI enhancement failed.");
      }
      onEnhanced(data.text, data.provider);
    } catch (err) {
      onError(err.message);
    } finally {
      setActiveMode("");
    }
  };

  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
      <span className="text-xs font-semibold text-slate-600">AI Text Tools:</span>
      <div className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            disabled={Boolean(activeMode)}
            onClick={() => handleEnhance(m.id)}
            className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50 cursor-pointer"
          >
            {activeMode === m.id ? "Processing..." : m.label}
          </button>
        ))}
      </div>
    </div>
  );
}
