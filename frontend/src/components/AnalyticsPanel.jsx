export default function AnalyticsPanel({ stats }) {
  if (!stats) return null;

  const maxCount = Math.max(...stats.by_language.map((l) => l.count), 1);

  return (
    <section className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-slate-800">Usage & Analytics</h2>
        <span className="text-xs font-medium text-slate-500">{stats.scope}</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4 text-center">
        <div className="rounded-lg bg-white p-2.5 border border-slate-200">
          <div className="text-lg font-bold text-slate-900">{stats.total_clips}</div>
          <div className="text-xs text-slate-500">Total Clips</div>
        </div>
        <div className="rounded-lg bg-white p-2.5 border border-slate-200">
          <div className="text-lg font-bold text-blue-600">
            {stats.total_chars.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500">Characters</div>
        </div>
        <div className="rounded-lg bg-white p-2.5 border border-slate-200">
          <div className="text-lg font-bold text-amber-500">{stats.favorites}</div>
          <div className="text-xs text-slate-500">Favorites</div>
        </div>
        <div className="rounded-lg bg-white p-2.5 border border-slate-200">
          <div className="text-lg font-bold text-emerald-600">
            {stats.registered_users !== null ? stats.registered_users : `${stats.used_today}/${stats.daily_limit}`}
          </div>
          <div className="text-xs text-slate-500">
            {stats.registered_users !== null ? "Total Users" : "Daily Quota"}
          </div>
        </div>
      </div>

      {stats.by_language.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-600">Usage by Language</div>
          {stats.by_language.map((row) => (
            <div key={row.language_name} className="flex items-center gap-2 text-xs">
              <span className="w-20 truncate text-slate-700">{row.language_name}</span>
              <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full"
                  style={{ width: `${Math.round((row.count / maxCount) * 100)}%` }}
                />
              </div>
              <span className="w-6 text-right font-semibold text-slate-700">{row.count}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
