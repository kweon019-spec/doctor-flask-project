from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from datetime import date, timedelta
from app.core.database import get_db
from app.models.user import User, UserRole
from app.models.routine import Routine
from app.models.routine_execution import RoutineExecution
from app.models.health_data import HealthData
from app.api.auth import get_current_active_user
from app.schemas.routine import RoutineCreate, RoutineUpdate, RoutineResponse

router = APIRouter()


def get_current_admin(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """관리자 권한 확인"""
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=403,
            detail="관리자 권한이 필요합니다"
        )
    return current_user


@router.post("/routine", response_model=RoutineResponse, status_code=201)
def create_routine(
    routine_data: RoutineCreate,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """루틴 생성"""
    db_routine = Routine(**routine_data.model_dump())
    db.add(db_routine)
    db.commit()
    db.refresh(db_routine)
    return db_routine


@router.put("/routine/{routine_id}", response_model=RoutineResponse)
def update_routine(
    routine_id: int,
    routine_data: RoutineUpdate,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """루틴 수정"""
    routine = db.query(Routine).filter(Routine.id == routine_id).first()
    if not routine:
        raise HTTPException(status_code=404, detail="루틴을 찾을 수 없습니다")
    
    update_data = routine_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(routine, field, value)
    
    db.commit()
    db.refresh(routine)
    return routine


@router.delete("/routine/{routine_id}", status_code=204)
def delete_routine(
    routine_id: int,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """루틴 삭제"""
    routine = db.query(Routine).filter(Routine.id == routine_id).first()
    if not routine:
        raise HTTPException(status_code=404, detail="루틴을 찾을 수 없습니다")
    
    db.delete(routine)
    db.commit()
    return None


@router.get("/routine", response_model=List[RoutineResponse])
def list_routines(
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """모든 루틴 조회"""
    routines = db.query(Routine).order_by(Routine.created_at.desc()).all()
    return routines


@router.get("/stats")
def get_admin_stats(
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """관리자 통계 조회"""
    today = date.today()
    week_ago = today - timedelta(days=7)
    month_ago = today - timedelta(days=30)
    
    # 전체 사용자 수
    total_users = db.query(func.count(User.id)).scalar()
    
    # 활성 사용자 수 (최근 7일간 활동한 사용자)
    active_users = db.query(func.count(func.distinct(HealthData.user_id))).filter(
        HealthData.date >= week_ago
    ).scalar()
    
    # 전체 루틴 수
    total_routines = db.query(func.count(Routine.id)).scalar()
    active_routines = db.query(func.count(Routine.id)).filter(
        Routine.is_active == True
    ).scalar()
    
    # 최근 7일간 루틴 실행 수
    routine_executions_week = db.query(func.count(RoutineExecution.id)).filter(
        RoutineExecution.date >= week_ago
    ).scalar()
    
    # 최근 7일간 완료된 루틴 수
    completed_routines_week = db.query(func.count(RoutineExecution.id)).filter(
        and_(
            RoutineExecution.date >= week_ago,
            RoutineExecution.completed == True
        )
    ).scalar()
    
    # 최근 30일간 평균 걸음 수
    avg_steps_month = db.query(func.avg(HealthData.steps)).filter(
        HealthData.date >= month_ago
    ).scalar() or 0
    
    stats = {
        "users": {
            "total": total_users,
            "active_last_week": active_users
        },
        "routines": {
            "total": total_routines,
            "active": active_routines
        },
        "activity_last_week": {
            "routine_executions": routine_executions_week,
            "completed_routines": completed_routines_week,
            "completion_rate": (
                (completed_routines_week / routine_executions_week * 100)
                if routine_executions_week > 0 else 0
            )
        },
        "health_data_last_month": {
            "average_steps": round(float(avg_steps_month), 2)
        }
    }
    
    return stats

