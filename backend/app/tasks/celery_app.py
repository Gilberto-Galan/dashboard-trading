from celery import Celery

from app.core.config import settings


celery_app = Celery(
    "trading_tasks",
    broker=settings.redis_url,
    backend=settings.redis_url,
    include=["app.tasks.jobs"],
)

celery_app.conf.timezone = "UTC"
celery_app.conf.beat_schedule = {
    "refresh-prices-every-30-seconds": {
        "task": "app.tasks.jobs.refresh_prices",
        "schedule": 30.0,
    }
}
