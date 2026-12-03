export default function VoiceSelector({ voices, selectedVoice, onChange }) {
  return (
    <div>
      <label
        htmlFor="voice-select"
        className="block mb-1.5 text-sm font-medium text-slate-700"
      >
        Voice:
      </label>
      <select
        id="voice-select"
        value={selectedVoice}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
      >
        {voices.map((voice) => (
          <option key={voice.id} value={voice.id}>
            {voice.name}
          </option>
        ))}
      </select>
    </div>
  );
}
