const SPEED_OPTIONS = [
  { label: "0.75x (Slow)", value: "-25%" },
  { label: "1.0x (Normal)", value: "+0%" },
  { label: "1.25x (Fast)", value: "+25%" },
  { label: "1.5x (Very Fast)", value: "+50%" },
];

const PITCH_OPTIONS = [
  { label: "Low (-10Hz)", value: "-10Hz" },
  { label: "Normal (0Hz)", value: "+0Hz" },
  { label: "High (+10Hz)", value: "+10Hz" },
];

export default function AudioControls({ rate, pitch, onRateChange, onPitchChange }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
      <div>
        <label
          htmlFor="rate-select"
          className="block mb-1.5 text-sm font-medium text-slate-700"
        >
          Speaking Speed:
        </label>
        <select
          id="rate-select"
          value={rate}
          onChange={(e) => onRateChange(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
        >
          {SPEED_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="pitch-select"
          className="block mb-1.5 text-sm font-medium text-slate-700"
        >
          Voice Pitch:
        </label>
        <select
          id="pitch-select"
          value={pitch}
          onChange={(e) => onPitchChange(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
        >
          {PITCH_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
