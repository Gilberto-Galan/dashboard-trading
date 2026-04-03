from datetime import datetime

from pydantic import BaseModel, ConfigDict


class AssetRead(BaseModel):
    id: int
    symbol: str
    name: str
    market: str

    model_config = ConfigDict(from_attributes=True)


class PriceRead(BaseModel):
    timestamp: datetime
    open: float
    high: float
    low: float
    close: float
    volume: float

    model_config = ConfigDict(from_attributes=True)


class TradeRead(BaseModel):
    timestamp: datetime
    side: str
    quantity: float
    price: float
    fee: float
    strategy: str

    model_config = ConfigDict(from_attributes=True)


class IndicatorPoint(BaseModel):
    timestamp: datetime
    close: float
    sma_20: float | None
    rsi_14: float | None
    macd: float | None
    macd_signal: float | None
    macd_histogram: float | None


class IndicatorResponse(BaseModel):
    asset: str
    points: list[IndicatorPoint]


class LivePriceMessage(BaseModel):
    symbol: str
    timestamp: datetime
    price: float
    open: float
    high: float
    low: float
    volume: float
