function formatNumber(value) {
  return new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(value);
}

export default function TradesTable({ trades }) {
  return (
    <section className="rounded-2xl border border-slate-700/50 bg-slate-900/70 p-4 shadow-panel backdrop-blur-sm">
      <h2 className="mb-3 text-lg font-semibold text-slate-100">Trades recientes</h2>
      <div className="max-h-[320px] overflow-auto">
        <table className="min-w-full text-sm">
          <thead className="sticky top-0 bg-slate-950/90 text-slate-300">
            <tr>
              <th className="px-3 py-2 text-left">Hora</th>
              <th className="px-3 py-2 text-left">Lado</th>
              <th className="px-3 py-2 text-right">Qty</th>
              <th className="px-3 py-2 text-right">Precio</th>
              <th className="px-3 py-2 text-right">Fee</th>
              <th className="px-3 py-2 text-left">Estrategia</th>
            </tr>
          </thead>
          <tbody>
            {trades.map((trade) => (
              <tr key={`${trade.timestamp}-${trade.price}`} className="border-t border-slate-800 text-slate-200">
                <td className="px-3 py-2">{new Date(trade.timestamp).toLocaleString()}</td>
                <td className={`px-3 py-2 ${trade.side === "buy" ? "text-emerald-300" : "text-rose-300"}`}>
                  {trade.side.toUpperCase()}
                </td>
                <td className="px-3 py-2 text-right">{formatNumber(trade.quantity)}</td>
                <td className="px-3 py-2 text-right">{formatNumber(trade.price)}</td>
                <td className="px-3 py-2 text-right">{formatNumber(trade.fee)}</td>
                <td className="px-3 py-2">{trade.strategy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
