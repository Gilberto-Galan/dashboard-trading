from __future__ import annotations

from datetime import datetime, timedelta
import random

from sqlalchemy import select

from app.db import SessionLocal
from app.models import Asset, Price
from app.tasks.celery_app import celery_app


@celery_app.task(name="app.tasks.jobs.refresh_prices")
def refresh_prices() -> dict:
    db = SessionLocal()
    try:
        assets = list(db.scalars(select(Asset)))
        inserted = 0
        now = datetime.utcnow().replace(second=0, microsecond=0)

        for asset in assets:
            last = db.scalar(
                select(Price)
                .where(Price.asset_id == asset.id)
                .order_by(Price.timestamp.desc())
                .limit(1)
            )

            if last is None:
                continue

            drift = random.uniform(-0.0025, 0.0025)
            open_price = last.close
            close_price = max(0.1, open_price * (1 + drift))
            high_price = max(open_price, close_price) * (1 + random.uniform(0.0, 0.0015))
            low_price = min(open_price, close_price) * (1 - random.uniform(0.0, 0.0015))

            next_timestamp = max(now, last.timestamp + timedelta(minutes=1))
            db.add(
                Price(
                    asset_id=asset.id,
                    timestamp=next_timestamp,
                    open=open_price,
                    high=high_price,
                    low=low_price,
                    close=close_price,
                    volume=random.uniform(900, 4700),
                )
            )
            inserted += 1

        db.commit()
        return {"status": "ok", "inserted": inserted}
    finally:
        db.close()
