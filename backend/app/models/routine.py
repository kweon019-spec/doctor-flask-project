from sqlalchemy import Column, Integer, String, Text, Enum, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base


class RoutineCategory(str, enum.Enum):
    EXERCISE = "exercise"  # 운동
    STRETCHING = "stretching"  # 스트레칭
    LIFESTYLE = "lifestyle"  # 생활


class RoutineDifficulty(str, enum.Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"


class Routine(Base):
    __tablename__ = "routines"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    description = Column(Text, nullable=True)
    category = Column(Enum(RoutineCategory), nullable=False)
    difficulty = Column(Enum(RoutineDifficulty), default=RoutineDifficulty.MEDIUM)
    duration_minutes = Column(Integer, nullable=True)  # 예상 소요 시간 (분)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    executions = relationship("RoutineExecution", back_populates="routine", cascade="all, delete-orphan")

    __table_args__ = (
        {"comment": "루틴 정보"}
    )

