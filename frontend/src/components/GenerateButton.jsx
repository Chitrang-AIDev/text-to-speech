export default function GenerateButton({ loading, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="w-full rounded-lg bg-blue-600 py-3 px-4 font-semibold text-white transition hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed cursor-pointer"
    >
      {loading ? "Generating Speech..." : "Generate Speech"}
    </button>
  );
}
