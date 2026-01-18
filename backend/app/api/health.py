from datetime import date, timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_
from app.core.database import get_db
from app.models.user import User
from app.models.health_data import HealthData
from app.api.auth import get_current_active_user
from app.schemas.health import (
    HealthDataCreate,
    HealthDataUpdate,
    HealthDataResponse,
    HealthDataSummary,
)

router = APIRouter()


@router.post("/data", response_model=HealthDataResponse, status_code=201)
def create_health_data(
    health_data: HealthDataCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """건강 데이터 입력"""
    # 같은 날짜의 데이터가 있는지 확인
    existing_data = db.query(HealthData).filter(
        and_(
            HealthData.user_id == current_user.id,
            HealthData.date == health_data.date
        )
    ).first()
    
    if existing_data:
        # 기존 데이터 업데이트
        if health_data.steps is not None:
            existing_data.steps = health_data.steps
        if health_data.heart_rate is not None:
            existing_data.heart_rate = health_data.heart_rate
        if health_data.sleep_hours is not None:
            existing_data.sleep_hours = health_data.sleep_hours
        if health_data.weight is not None:
            existing_data.weight = health_data.weight
        
        db.commit()
        db.refresh(existing_data)
        return existing_data
    
    # 새 데이터 생성
    db_health_data = HealthData(
        user_id=current_user.id,
        date=health_data.date,
        steps=health_data.steps or 0,
        heart_rate=health_data.heart_rate,
        sleep_hours=health_data.sleep_hours,
        weight=health_data.weight
    )
    db.add(db_health_data)
    db.commit()
    db.refresh(db_health_data)
    
    return db_health_data


@router.get("/data", response_model=List[HealthDataResponse])
def get_health_data(
    period: str = Query(..., description="조회 기간: today, week, month"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """건강 데이터 조회 (오늘/주간/월간)"""
    today = date.today()
    
    if period == "today":
        start_date = today
        end_date = today
    elif period == "week":
        start_date = today - timedelta(days=6)  # 오늘 포함 7일
        end_date = today
    elif period == "month":
        start_date = today - timedelta(days=29)  # 오늘 포함 30일
        end_date = today
    else:
        raise HTTPException(
            status_code=400,
            detail="period는 today, week, month 중 하나여야 합니다"
        )
    
    health_data_list = db.query(HealthData).filter(
        and_(
            HealthData.user_id == current_user.id,
            HealthData.date >= start_date,
            HealthData.date <= end_date
        )
    ).order_by(HealthData.date.desc()).all()
    
    return health_data_list


@router.get("/data/summary", response_model=HealthDataSummary)
def get_today_summary(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """오늘의 건강 데이터 요약"""
    today = date.today()
    
    health_data = db.query(HealthData).filter(
        and_(
            HealthData.user_id == current_user.id,
            HealthData.date == today
        )
    ).first()
    
    if not health_data:
        return HealthDataSummary(
            date=today,
            steps=0,
            heart_rate=None,
            sleep_hours=None,
            weight=None
        )
    
    return HealthDataSummary(
        date=health_data.date,
        steps=health_data.steps,
        heart_rate=health_data.heart_rate,
        sleep_hours=health_data.sleep_hours,
        weight=health_data.weight
    )

