export default function DownloadButton({ audioUrl }) {
  const handleDownload = async () => {
    const response = await fetch(audioUrl);
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = "generated-speech.mp3";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(blobUrl);
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      className="w-full rounded-lg bg-slate-900 py-2.5 px-4 font-semibold text-white transition hover:bg-slate-800 cursor-pointer"
    >
      Download Audio
    </button>
  );
}
