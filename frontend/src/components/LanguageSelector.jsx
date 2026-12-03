export default function LanguageSelector({ languages, selectedLanguage, onChange }) {
  return (
    <div>
      <label
        htmlFor="language-select"
        className="block mb-1.5 text-sm font-medium text-slate-700"
      >
        Language:
      </label>
      <select
        id="language-select"
        value={selectedLanguage}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
      >
        {Object.entries(languages).map(([code, info]) => (
          <option key={code} value={code}>
            {info.name}
          </option>
        ))}
      </select>
    </div>
  );
}
