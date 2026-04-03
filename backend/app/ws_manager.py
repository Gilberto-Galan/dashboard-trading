from __future__ import annotations

from collections import defaultdict

from fastapi import WebSocket


class PriceConnectionManager:
    def __init__(self) -> None:
        self.active_connections: dict[str, set[WebSocket]] = defaultdict(set)

    async def connect(self, symbol: str, websocket: WebSocket) -> None:
        await websocket.accept()
        self.active_connections[symbol].add(websocket)

    def disconnect(self, symbol: str, websocket: WebSocket) -> None:
        self.active_connections[symbol].discard(websocket)

    async def broadcast(self, symbol: str, message: dict) -> None:
        stale_connections: list[WebSocket] = []
        for connection in self.active_connections[symbol]:
            try:
                await connection.send_json(message)
            except Exception:
                stale_connections.append(connection)

        for stale in stale_connections:
            self.disconnect(symbol, stale)


manager = PriceConnectionManager()
