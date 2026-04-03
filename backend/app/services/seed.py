from __future__ import annotations

from datetime import datetime, timedelta
import random

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Asset, Indicator, Price, Trade


def seed_database(db: Session) -> None:
    symbols = [
        ("BTCUSDT", "Bitcoin", "crypto", 65000.0),
        ("ETHUSDT", "Ethereum", "crypto", 3300.0),
        ("AAPL", "Apple Inc.", "equity", 180.0),
        ("NFLX", "Netflix", "equity", 620.0),
        ("WBD", "Warner Bros. Discovery", "equity", 9.2),
        ("PARA", "Paramount Global", "equity", 12.8),
        ("NVDA", "NVIDIA Corporation", "equity", 890.0),
        ("INTC", "Intel Corporation", "equity", 42.0),
        ("AMD", "Advanced Micro Devices", "equity", 178.0),
        ("IBM", "International Business Machines", "equity", 190.0),
        ("SPOT", "Spotify Technology", "equity", 315.0),
        ("SSNLF", "Samsung Electronics", "equity", 58.0),
        ("AMZN", "Amazon.com", "equity", 182.0),
    ]

    existing_symbols = set(db.scalars(select(Asset.symbol)))
    symbols_to_insert = [item for item in symbols if item[0] not in existing_symbols]
    if not symbols_to_insert:
        return

    assets: list[Asset] = []
    for symbol, name, market, _ in symbols_to_insert:
        asset = Asset(symbol=symbol, name=name, market=market)
        db.add(asset)
        assets.append(asset)

    db.flush()

    now = datetime.utcnow().replace(second=0, microsecond=0)
    points = 240

    for asset, (_, _, _, start_price) in zip(assets, symbols_to_insert, strict=True):
        price = start_price
        for i in range(points):
            ts = now - timedelta(minutes=points - i)

            drift = random.uniform(-0.006, 0.006)
            open_price = price
            close_price = max(0.1, open_price * (1 + drift))
            high_price = max(open_price, close_price) * (1 + random.uniform(0.0, 0.002))
            low_price = min(open_price, close_price) * (1 - random.uniform(0.0, 0.002))
            volume = random.uniform(1200, 5200)

            db.add(
                Price(
                    asset_id=asset.id,
                    timestamp=ts,
                    open=open_price,
                    high=high_price,
                    low=low_price,
                    close=close_price,
                    volume=volume,
                )
            )
            price = close_price

        for _ in range(18):
            side = random.choice(["buy", "sell"])
            qty = random.uniform(0.05, 2.5)
            trade_price = price * random.uniform(0.97, 1.03)
            fee = trade_price * qty * 0.001

            db.add(
                Trade(
                    asset_id=asset.id,
                    timestamp=now - timedelta(minutes=random.randint(1, points)),
                    side=side,
                    quantity=qty,
                    price=trade_price,
                    fee=fee,
                    strategy=random.choice(["swing", "mean_reversion", "breakout", "manual"]),
                )
            )

        db.add(
            Indicator(
                asset_id=asset.id,
                name="SMA_20",
                timestamp=now,
                value=price,
                meta={"note": "example seeded indicator"},
            )
        )

    db.commit()
