from pydantic import BaseModel
from datetime import date
from typing import Optional, Dict, Any
from app.models.health_report import ReportType


class HealthReportResponse(BaseModel):
    id: int
    user_id: int
    report_type: ReportType
    start_date: date
    end_date: date
    summary: Optional[str] = None
    statistics: Optional[Dict[str, Any]] = None
    created_at: str

    class Config:
        from_attributes = True

