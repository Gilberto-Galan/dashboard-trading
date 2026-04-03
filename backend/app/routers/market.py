from datetime import datetime

import pandas as pd
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import Select, select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Asset, Price, Trade
from app.schemas import AssetRead, IndicatorPoint, IndicatorResponse, PriceRead, TradeRead
from app.services.indicators import calculate_indicator_frame


router = APIRouter(prefix="/api", tags=["market"])


def _find_asset_or_404(db: Session, symbol: str) -> Asset:
    asset = db.scalar(select(Asset).where(Asset.symbol == symbol.upper()))
    if asset is None:
        raise HTTPException(status_code=404, detail=f"Asset {symbol} not found")
    return asset


@router.get("/assets", response_model=list[AssetRead])
def list_assets(db: Session = Depends(get_db)) -> list[Asset]:
    stmt: Select[tuple[Asset]] = select(Asset).order_by(Asset.symbol)
    return list(db.scalars(stmt))


@router.get("/prices/{symbol}", response_model=list[PriceRead])
def get_historical_prices(
    symbol: str,
    start: datetime | None = Query(default=None),
    end: datetime | None = Query(default=None),
    limit: int = Query(default=500, ge=1, le=5000),
    db: Session = Depends(get_db),
) -> list[Price]:
    asset = _find_asset_or_404(db, symbol)

    stmt = select(Price).where(Price.asset_id == asset.id)
    if start is not None:
        stmt = stmt.where(Price.timestamp >= start)
    if end is not None:
        stmt = stmt.where(Price.timestamp <= end)

    stmt = stmt.order_by(Price.timestamp.asc()).limit(limit)
    return list(db.scalars(stmt))


@router.get("/trades/{symbol}", response_model=list[TradeRead])
def get_trades(
    symbol: str,
    start: datetime | None = Query(default=None),
    end: datetime | None = Query(default=None),
    limit: int = Query(default=100, ge=1, le=2000),
    db: Session = Depends(get_db),
) -> list[Trade]:
    asset = _find_asset_or_404(db, symbol)

    stmt = select(Trade).where(Trade.asset_id == asset.id)
    if start is not None:
        stmt = stmt.where(Trade.timestamp >= start)
    if end is not None:
        stmt = stmt.where(Trade.timestamp <= end)

    stmt = stmt.order_by(Trade.timestamp.desc()).limit(limit)
    return list(db.scalars(stmt))


@router.get("/indicators/{symbol}", response_model=IndicatorResponse)
def get_indicator_series(
    symbol: str,
    start: datetime | None = Query(default=None),
    end: datetime | None = Query(default=None),
    limit: int = Query(default=500, ge=20, le=5000),
    db: Session = Depends(get_db),
) -> IndicatorResponse:
    asset = _find_asset_or_404(db, symbol)

    stmt = select(Price).where(Price.asset_id == asset.id)
    if start is not None:
        stmt = stmt.where(Price.timestamp >= start)
    if end is not None:
        stmt = stmt.where(Price.timestamp <= end)

    prices = list(db.scalars(stmt.order_by(Price.timestamp.asc()).limit(limit)))
    if not prices:
        return IndicatorResponse(asset=asset.symbol, points=[])

    records = [
        {
            "timestamp": p.timestamp,
            "close": p.close,
        }
        for p in prices
    ]
    frame = calculate_indicator_frame(pd.DataFrame(records))

    points = [
        IndicatorPoint(
            timestamp=row["timestamp"],
            close=float(row["close"]),
            sma_20=(float(row["sma_20"]) if pd.notna(row["sma_20"]) else None),
            rsi_14=(float(row["rsi_14"]) if pd.notna(row["rsi_14"]) else None),
            macd=(float(row["macd"]) if pd.notna(row["macd"]) else None),
            macd_signal=(float(row["macd_signal"]) if pd.notna(row["macd_signal"]) else None),
            macd_histogram=(float(row["macd_histogram"]) if pd.notna(row["macd_histogram"]) else None),
        )
        for _, row in frame.iterrows()
    ]

    return IndicatorResponse(asset=asset.symbol, points=points)
