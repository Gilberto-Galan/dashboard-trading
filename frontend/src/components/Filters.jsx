export default function Filters({
  assets,
  selectedAsset,
  onAssetChange,
  startDate,
  endDate,
  onStartChange,
  onEndChange,
  onRefresh,
}) {
  return (
    <section className="rounded-2xl border border-slate-700/50 bg-slate-900/70 p-4 shadow-panel backdrop-blur-sm">
      <div className="grid gap-4 md:grid-cols-5">
        <label className="flex flex-col gap-2 text-sm text-slate-200">
          Activo
          <select
            className="rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-slate-100 outline-none ring-accent-500 transition focus:ring-2"
            value={selectedAsset}
            onChange={(event) => onAssetChange(event.target.value)}
          >
            {assets.map((asset) => (
              <option key={asset.symbol} value={asset.symbol}>
                {asset.symbol} - {asset.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm text-slate-200">
          Fecha inicial
          <input
            className="rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-slate-100 outline-none ring-accent-500 transition focus:ring-2"
            type="datetime-local"
            value={startDate}
            onChange={(event) => onStartChange(event.target.value)}
          />
        </label>

        <label className="flex flex-col gap-2 text-sm text-slate-200">
          Fecha final
          <input
            className="rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-slate-100 outline-none ring-accent-500 transition focus:ring-2"
            type="datetime-local"
            value={endDate}
            onChange={(event) => onEndChange(event.target.value)}
          />
        </label>

        <button
          className="mt-6 rounded-lg bg-accent-500 px-4 py-2 font-semibold text-slate-950 transition hover:bg-accent-700"
          onClick={onRefresh}
          type="button"
        >
          Actualizar
        </button>
      </div>
    </section>
  );
}
