const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
const WS_BASE = import.meta.env.VITE_WS_URL ?? "ws://localhost:8000";

function toQuery(params) {
  const qp = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      qp.append(key, value);
    }
  });
  return qp.toString();
}

export async function fetchAssets() {
  const response = await fetch(`${API_BASE}/api/assets`);
  if (!response.ok) {
    throw new Error("No se pudo obtener la lista de activos");
  }
  return response.json();
}

export async function fetchPrices(symbol, start, end) {
  const query = toQuery({ start, end, limit: 1000 });
  const response = await fetch(`${API_BASE}/api/prices/${symbol}?${query}`);
  if (!response.ok) {
    throw new Error("No se pudieron cargar precios historicos");
  }
  return response.json();
}

export async function fetchTrades(symbol, start, end) {
  const query = toQuery({ start, end, limit: 200 });
  const response = await fetch(`${API_BASE}/api/trades/${symbol}?${query}`);
  if (!response.ok) {
    throw new Error("No se pudieron cargar trades");
  }
  return response.json();
}

export async function fetchIndicators(symbol, start, end) {
  const query = toQuery({ start, end, limit: 1000 });
  const response = await fetch(`${API_BASE}/api/indicators/${symbol}?${query}`);
  if (!response.ok) {
    throw new Error("No se pudieron cargar indicadores");
  }
  return response.json();
}

export function createPriceSocket(symbol) {
  return new WebSocket(`${WS_BASE}/ws/prices/${symbol}`);
}
