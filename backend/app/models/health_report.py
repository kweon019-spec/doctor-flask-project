from sqlalchemy import Column, Integer, String, Text, Date, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base


class ReportType(str, enum.Enum):
    WEEKLY = "weekly"
    MONTHLY = "monthly"


class HealthReport(Base):
    __tablename__ = "health_reports"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    report_type = Column(Enum(ReportType), nullable=False)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    summary = Column(Text, nullable=True)  # 리포트 요약 텍스트
    statistics = Column(JSON, nullable=True)  # 통계 데이터 (JSON 형태)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    user = relationship("User", back_populates="health_reports")

    __table_args__ = (
        {"comment": "건강 리포트"}
    )

