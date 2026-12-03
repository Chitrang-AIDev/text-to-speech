import DownloadButton from "./DownloadButton";

export default function AudioPlayer({ audioUrl }) {
  if (!audioUrl) return null;

  return (
    <div className="mt-7 pt-6 border-t border-slate-200 text-center">
      <h2 className="text-base font-semibold text-slate-800 mb-3">
        Generated Audio
      </h2>
      <audio controls src={audioUrl} className="w-full mb-4">
        Your browser does not support the audio element.
      </audio>
      <DownloadButton audioUrl={audioUrl} />
    </div>
  );
}
