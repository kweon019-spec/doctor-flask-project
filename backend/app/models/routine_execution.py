from sqlalchemy import Column, Integer, Date, DateTime, ForeignKey, Boolean, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class RoutineExecution(Base):
    __tablename__ = "routine_executions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    routine_id = Column(Integer, ForeignKey("routines.id"), nullable=False)
    date = Column(Date, nullable=False, index=True)
    completed = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="routine_executions")
    routine = relationship("Routine", back_populates="executions")

    __table_args__ = (
        UniqueConstraint("user_id", "routine_id", "date", name="uq_user_routine_date"),
        {"comment": "루틴 실행 기록"}
    )

