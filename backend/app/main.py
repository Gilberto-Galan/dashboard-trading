from __future__ import annotations

import asyncio
from datetime import datetime
import random

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select

from app.core.config import settings
from app.db import Base, SessionLocal, engine
from app.models import Asset, Price
from app.routers.market import router as market_router
from app.services.seed import seed_database
from app.ws_manager import manager


app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(market_router)


@app.on_event("startup")
def startup() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": settings.app_name}


@app.websocket("/ws/prices/{symbol}")
async def websocket_prices(websocket: WebSocket, symbol: str) -> None:
    symbol = symbol.upper()
    await manager.connect(symbol, websocket)

    db = SessionLocal()
    try:
        asset = db.scalar(select(Asset).where(Asset.symbol == symbol))
        if asset is None:
            await websocket.send_json({"error": f"Asset {symbol} not found"})
            return

        while True:
            latest = db.scalar(
                select(Price)
                .where(Price.asset_id == asset.id)
                .order_by(Price.timestamp.desc())
                .limit(1)
            )
            if latest is None:
                await asyncio.sleep(settings.websocket_interval_seconds)
                continue

            # Demo tick generation around the latest persisted close price.
            tick_price = latest.close * (1 + random.uniform(-0.0009, 0.0009))
            now = datetime.utcnow().isoformat()
            await manager.broadcast(
                symbol,
                {
                    "symbol": symbol,
                    "timestamp": now,
                    "price": round(tick_price, 4),
                    "open": latest.open,
                    "high": max(latest.high, tick_price),
                    "low": min(latest.low, tick_price),
                    "volume": latest.volume,
                },
            )
            await asyncio.sleep(settings.websocket_interval_seconds)
    except WebSocketDisconnect:
        pass
    finally:
        manager.disconnect(symbol, websocket)
        db.close()
