export default function TextInput({ text, onChange, onClear, maxLength }) {
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="mb-5">
      <div className="flex items-center justify-between mb-1.5 text-sm font-medium text-slate-700">
        <label htmlFor="tts-text">Enter your text:</label>
        {text.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="text-red-600 hover:text-red-700 text-xs font-semibold cursor-pointer"
          >
            Clear Text
          </button>
        )}
      </div>

      <textarea
        id="tts-text"
        rows={5}
        value={text}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type or paste text to convert into speech..."
        className="w-full rounded-lg border border-slate-300 p-3 text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
      />

      <div className="flex justify-between mt-1.5 text-xs text-slate-500">
        <span>Words: {wordCount}</span>
        <span>
          Characters: {text.length}/{maxLength}
        </span>
      </div>
    </div>
  );
}
