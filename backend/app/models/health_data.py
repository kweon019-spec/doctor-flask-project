from sqlalchemy import Column, Integer, Float, Date, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class HealthData(Base):
    __tablename__ = "health_data"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    date = Column(Date, nullable=False, index=True)
    steps = Column(Integer, default=0)  # 걸음 수
    heart_rate = Column(Integer, nullable=True)  # 심박수 (bpm)
    sleep_hours = Column(Float, nullable=True)  # 수면 시간 (시간)
    weight = Column(Float, nullable=True)  # 체중 (kg)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="health_data")

    __table_args__ = (
        {"comment": "사용자 건강 데이터"}
    )

