from pydantic import BaseModel
from datetime import date
from typing import Optional


class HealthDataCreate(BaseModel):
    date: date
    steps: Optional[int] = 0
    heart_rate: Optional[int] = None
    sleep_hours: Optional[float] = None
    weight: Optional[float] = None


class HealthDataUpdate(BaseModel):
    steps: Optional[int] = None
    heart_rate: Optional[int] = None
    sleep_hours: Optional[float] = None
    weight: Optional[float] = None


class HealthDataResponse(BaseModel):
    id: int
    user_id: int
    date: date
    steps: int
    heart_rate: Optional[int] = None
    sleep_hours: Optional[float] = None
    weight: Optional[float] = None
    created_at: str
    updated_at: Optional[str] = None

    class Config:
        from_attributes = True


class HealthDataSummary(BaseModel):
    date: date
    steps: int
    heart_rate: Optional[int] = None
    sleep_hours: Optional[float] = None
    weight: Optional[float] = None

