export default function HistoryPanel({
  items,
  favoritesOnly,
  onToggleFilter,
  onPlay,
  onToggleFavorite,
  onDelete,
}) {
  return (
    <section className="mt-8 pt-6 border-t border-slate-200">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-slate-800">
          Speech History ({items.length})
        </h2>
        <button
          type="button"
          onClick={onToggleFilter}
          className={`rounded-full px-3 py-1 text-xs font-semibold border transition cursor-pointer ${
            favoritesOnly
              ? "bg-amber-100 border-amber-300 text-amber-800"
              : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200"
          }`}
        >
          {favoritesOnly ? "★ Favorites Only" : "Show Favorites Only"}
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-4">
          {favoritesOnly
            ? "No favorite clips yet. Star any item to keep it saved."
            : "No speech generated yet. Your recent audio clips will appear here."}
        </p>
      ) : (
        <ul className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {items.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-slate-800 font-medium line-clamp-2">
                  "{item.text}"
                </p>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    title="Toggle Favorite"
                    onClick={() => onToggleFavorite(item.id)}
                    className={`px-2 py-1 rounded text-xs font-bold cursor-pointer ${
                      item.is_favorite
                        ? "text-amber-500 bg-amber-50"
                        : "text-slate-400 hover:text-amber-500"
                    }`}
                  >
                    {item.is_favorite ? "★" : "☆"}
                  </button>
                  <button
                    type="button"
                    title="Delete"
                    onClick={() => onDelete(item.id)}
                    className="px-2 py-1 rounded text-xs text-red-500 hover:bg-red-50 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                <span>
                  {item.language_name} • {item.voice_name} • Speed {item.rate}
                </span>
                <button
                  type="button"
                  onClick={() => onPlay(item)}
                  className="text-blue-600 font-semibold hover:underline cursor-pointer"
                >
                  Load & Play
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
