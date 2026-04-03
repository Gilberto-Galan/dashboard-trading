import { useEffect, useMemo, useState } from "react";

import { createPriceSocket, fetchAssets, fetchIndicators, fetchPrices, fetchTrades } from "./api";
import Filters from "./components/Filters";
import PriceChart from "./components/PriceChart";
import TradesTable from "./components/TradesTable";

function toInputDatetime(value) {
  const d = new Date(value);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function toIsoOrNull(value) {
  return value ? new Date(value).toISOString() : null;
}

export default function App() {
  const [assets, setAssets] = useState([]);
  const [selectedAsset, setSelectedAsset] = useState("");

  const [prices, setPrices] = useState([]);
  const [trades, setTrades] = useState([]);
  const [indicators, setIndicators] = useState([]);

  const now = Date.now();
  const [startDate, setStartDate] = useState(toInputDatetime(now - 1000 * 60 * 180));
  const [endDate, setEndDate] = useState(toInputDatetime(now + 1000 * 60));

  const [livePrice, setLivePrice] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadAssets() {
      try {
        const result = await fetchAssets();
        setAssets(result);
        if (result.length && !selectedAsset) {
          setSelectedAsset(result[0].symbol);
        }
      } catch (err) {
        setError(err.message);
      }
    }

    loadAssets();
  }, []);

  async function loadMarketData(assetSymbol, start, end) {
    if (!assetSymbol) {
      return;
    }

    setLoading(true);
    setError("");
    try {
      // REST bootstrap for historical context in one concurrent batch.
      const [priceSeries, tradeSeries, indicatorSeries] = await Promise.all([
        fetchPrices(assetSymbol, start, end),
        fetchTrades(assetSymbol, start, end),
        fetchIndicators(assetSymbol, start, end),
      ]);
      setPrices(priceSeries);
      setTrades(tradeSeries);
      setIndicators(indicatorSeries.points ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMarketData(selectedAsset, toIsoOrNull(startDate), toIsoOrNull(endDate));
  }, [selectedAsset]);

  useEffect(() => {
    if (!selectedAsset) {
      return undefined;
    }

    // WebSocket keeps the header price card updated in near real-time.
    const ws = createPriceSocket(selectedAsset);
    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message?.error) {
        setError(message.error);
        return;
      }
      setLivePrice(message);
    };

    ws.onerror = () => {
      setError("No se pudo abrir WebSocket de precios");
    };

    return () => {
      ws.close();
    };
  }, [selectedAsset]);

  const pnlHint = useMemo(() => {
    if (!trades.length) {
      return 0;
    }
    return trades.reduce((acc, t) => acc + (t.side === "sell" ? 1 : -1) * t.price * t.quantity, 0);
  }, [trades]);

  return (
    <main className="mx-auto flex max-w-[1320px] flex-col gap-4 px-4 py-6 md:px-8">
      <header className="rounded-2xl border border-slate-700/40 bg-slate-900/70 p-5 shadow-panel backdrop-blur-sm">
        <h1 className="text-2xl font-bold text-slate-100 md:text-3xl">Trading Analytics Dashboard</h1>
        <p className="mt-1 text-slate-300">Tiempo real</p>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-slate-700 bg-slate-950/70 p-3">
            <p className="text-xs uppercase tracking-wider text-slate-400">Activo actual</p>
            <p className="text-xl font-semibold text-slate-100">{selectedAsset || "-"}</p>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-950/70 p-3">
            <p className="text-xs uppercase tracking-wider text-slate-400">Tick en vivo</p>
            <p className="text-xl font-semibold text-emerald-300">
              {livePrice?.price ? Number(livePrice.price).toFixed(4) : "Sin datos"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-950/70 p-3">
            <p className="text-xs uppercase tracking-wider text-slate-400">PnL aproximado</p>
            <p className={`text-xl font-semibold ${pnlHint >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
              {pnlHint.toFixed(2)}
            </p>
          </div>
        </div>
      </header>

      <Filters
        assets={assets}
        selectedAsset={selectedAsset}
        onAssetChange={setSelectedAsset}
        startDate={startDate}
        endDate={endDate}
        onStartChange={setStartDate}
        onEndChange={setEndDate}
        onRefresh={() => loadMarketData(selectedAsset, toIsoOrNull(startDate), toIsoOrNull(endDate))}
      />

      {error ? (
        <section className="rounded-xl border border-rose-700/70 bg-rose-950/50 p-3 text-rose-200">{error}</section>
      ) : null}

      {loading ? <p className="text-slate-200">Cargando datos...</p> : null}

      <PriceChart prices={prices} indicators={indicators} />
      <TradesTable trades={trades} />
    </main>
  );
}
