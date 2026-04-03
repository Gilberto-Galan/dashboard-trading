import Plot from "react-plotly.js";

export default function PriceChart({ prices, indicators }) {
  if (!prices.length) {
    return (
      <section className="rounded-2xl border border-slate-700/50 bg-slate-900/70 p-5 shadow-panel backdrop-blur-sm">
        <p className="text-slate-300">No hay datos para el rango seleccionado.</p>
      </section>
    );
  }

  const dates = prices.map((p) => p.timestamp);

  const candles = {
    type: "candlestick",
    x: dates,
    open: prices.map((p) => p.open),
    high: prices.map((p) => p.high),
    low: prices.map((p) => p.low),
    close: prices.map((p) => p.close),
    name: "OHLC",
    increasing: { line: { color: "#00c2a8" } },
    decreasing: { line: { color: "#ff6b6b" } },
    yaxis: "y1",
  };

  const sma = {
    type: "scatter",
    mode: "lines",
    x: indicators.map((p) => p.timestamp),
    y: indicators.map((p) => p.sma_20),
    name: "SMA 20",
    line: { color: "#e9993e", width: 2 },
    yaxis: "y1",
  };

  const rsi = {
    type: "scatter",
    mode: "lines",
    x: indicators.map((p) => p.timestamp),
    y: indicators.map((p) => p.rsi_14),
    name: "RSI 14",
    line: { color: "#5aa9ff", width: 2 },
    yaxis: "y2",
  };

  const macd = {
    type: "scatter",
    mode: "lines",
    x: indicators.map((p) => p.timestamp),
    y: indicators.map((p) => p.macd),
    name: "MACD",
    line: { color: "#ffc857", width: 1.8 },
    yaxis: "y3",
  };

  const macdSignal = {
    type: "scatter",
    mode: "lines",
    x: indicators.map((p) => p.timestamp),
    y: indicators.map((p) => p.macd_signal),
    name: "MACD Signal",
    line: { color: "#ff8a5b", width: 1.6 },
    yaxis: "y3",
  };

  return (
    <section className="rounded-2xl border border-slate-700/50 bg-slate-900/70 p-4 shadow-panel backdrop-blur-sm">
      <h2 className="mb-3 text-lg font-semibold text-slate-100">Velas e Indicadores</h2>
      <Plot
        data={[candles, sma, rsi, macd, macdSignal]}
        layout={{
          autosize: true,
          height: 620,
          margin: { t: 20, l: 40, r: 40, b: 30 },
          paper_bgcolor: "rgba(0,0,0,0)",
          plot_bgcolor: "rgba(8,15,26,0.8)",
          font: { color: "#c9d7f0", family: "Space Grotesk, sans-serif" },
          xaxis: {
            rangeslider: { visible: false },
            showgrid: true,
            gridcolor: "rgba(169,184,213,0.08)",
          },
          yaxis: {
            domain: [0.42, 1],
            title: "Precio",
            showgrid: true,
            gridcolor: "rgba(169,184,213,0.08)",
          },
          yaxis2: {
            domain: [0.2, 0.37],
            title: "RSI",
            range: [0, 100],
            showgrid: true,
            gridcolor: "rgba(169,184,213,0.08)",
          },
          yaxis3: {
            domain: [0, 0.15],
            title: "MACD",
            showgrid: true,
            gridcolor: "rgba(169,184,213,0.08)",
          },
          legend: { orientation: "h", y: 1.09, x: 0 },
        }}
        useResizeHandler
        style={{ width: "100%" }}
        config={{ responsive: true, displaylogo: false }}
      />
    </section>
  );
}
