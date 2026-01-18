from pydantic import BaseModel
from datetime import date
from typing import Optional
from app.models.routine import RoutineCategory, RoutineDifficulty


class RoutineBase(BaseModel):
    name: str
    description: Optional[str] = None
    category: RoutineCategory
    difficulty: RoutineDifficulty = RoutineDifficulty.MEDIUM
    duration_minutes: Optional[int] = None


class RoutineCreate(RoutineBase):
    pass


class RoutineUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[RoutineCategory] = None
    difficulty: Optional[RoutineDifficulty] = None
    duration_minutes: Optional[int] = None
    is_active: Optional[bool] = None


class RoutineResponse(RoutineBase):
    id: int
    is_active: bool
    created_at: str
    updated_at: Optional[str] = None

    class Config:
        from_attributes = True


class RoutineExecutionCreate(BaseModel):
    routine_id: int
    date: date
    completed: bool = True


class RoutineExecutionResponse(BaseModel):
    id: int
    user_id: int
    routine_id: int
    date: date
    completed: bool
    created_at: str
    routine: RoutineResponse

    class Config:
        from_attributes = True

