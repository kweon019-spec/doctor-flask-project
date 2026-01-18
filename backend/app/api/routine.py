from datetime import date, timedelta
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_
from app.core.database import get_db
from app.models.user import User
from app.models.routine import Routine
from app.models.routine_execution import RoutineExecution
from app.api.auth import get_current_active_user
from app.schemas.routine import (
    RoutineResponse,
    RoutineExecutionCreate,
    RoutineExecutionResponse,
)
from app.utils.recommendation import recommend_routines

router = APIRouter()


@router.get("/recommend", response_model=List[RoutineResponse])
def get_recommended_routines(
    limit: int = Query(5, ge=1, le=20, description="추천 루틴 개수"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """루틴 추천"""
    recommended = recommend_routines(db, current_user, limit)
    return recommended


@router.post("/run", response_model=RoutineExecutionResponse, status_code=201)
def record_routine_execution(
    execution: RoutineExecutionCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """루틴 실행 기록"""
    # 루틴 존재 확인
    routine = db.query(Routine).filter(Routine.id == execution.routine_id).first()
    if not routine:
        raise HTTPException(status_code=404, detail="루틴을 찾을 수 없습니다")
    
    if not routine.is_active:
        raise HTTPException(status_code=400, detail="비활성화된 루틴입니다")
    
    # 기존 실행 기록 확인
    existing = db.query(RoutineExecution).filter(
        and_(
            RoutineExecution.user_id == current_user.id,
            RoutineExecution.routine_id == execution.routine_id,
            RoutineExecution.date == execution.date
        )
    ).first()
    
    if existing:
        # 기존 기록 업데이트
        existing.completed = execution.completed
        db.commit()
        db.refresh(existing)
        # 관계 로드
        existing.routine = routine
        return existing
    
    # 새 실행 기록 생성
    db_execution = RoutineExecution(
        user_id=current_user.id,
        routine_id=execution.routine_id,
        date=execution.date,
        completed=execution.completed
    )
    db.add(db_execution)
    db.commit()
    db.refresh(db_execution)
    db_execution.routine = routine
    
    return db_execution


@router.get("/history", response_model=List[RoutineExecutionResponse])
def get_routine_history(
    start_date: date = Query(..., description="시작 날짜"),
    end_date: date = Query(None, description="종료 날짜 (기본값: 오늘)"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """루틴 실행 히스토리 조회"""
    if end_date is None:
        end_date = date.today()
    
    if start_date > end_date:
        raise HTTPException(status_code=400, detail="시작 날짜가 종료 날짜보다 늦을 수 없습니다")
    
    executions = db.query(RoutineExecution).filter(
        and_(
            RoutineExecution.user_id == current_user.id,
            RoutineExecution.date >= start_date,
            RoutineExecution.date <= end_date
        )
    ).order_by(RoutineExecution.date.desc()).all()
    
    # 관계 로드
    for execution in executions:
        execution.routine = db.query(Routine).filter(Routine.id == execution.routine_id).first()
    
    return executions


@router.get("/{routine_id}", response_model=RoutineResponse)
def get_routine(
    routine_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """루틴 상세 조회"""
    routine = db.query(Routine).filter(Routine.id == routine_id).first()
    if not routine:
        raise HTTPException(status_code=404, detail="루틴을 찾을 수 없습니다")
    return routine

