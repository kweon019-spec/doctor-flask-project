from datetime import date, timedelta
from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import and_, func
from app.core.database import get_db
from app.models.user import User
from app.models.health_data import HealthData
from app.models.routine_execution import RoutineExecution
from app.models.health_report import HealthReport, ReportType
from app.api.auth import get_current_active_user
from app.schemas.report import HealthReportResponse

router = APIRouter()


def generate_report_statistics(
    db: Session,
    user_id: int,
    start_date: date,
    end_date: date
) -> Dict[str, Any]:
    """리포트 통계 데이터 생성"""
    # 건강 데이터 통계
    health_data_list = db.query(HealthData).filter(
        and_(
            HealthData.user_id == user_id,
            HealthData.date >= start_date,
            HealthData.date <= end_date
        )
    ).all()
    
    stats = {
        "total_days": (end_date - start_date).days + 1,
        "data_days": len(health_data_list),
        "steps": {
            "total": sum(data.steps or 0 for data in health_data_list),
            "average": 0,
            "max": max((data.steps or 0 for data in health_data_list), default=0),
            "min": min((data.steps or 0 for data in health_data_list), default=0)
        },
        "heart_rate": {
            "average": 0,
            "max": 0,
            "min": 0
        },
        "sleep": {
            "total_hours": 0,
            "average_hours": 0
        },
        "routine_completion": {
            "total_executions": 0,
            "completed": 0,
            "completion_rate": 0
        }
    }
    
    if health_data_list:
        # 걸음 수 평균
        total_steps = stats["steps"]["total"]
        stats["steps"]["average"] = total_steps / len(health_data_list) if health_data_list else 0
        
        # 심박수 통계
        heart_rates = [data.heart_rate for data in health_data_list if data.heart_rate]
        if heart_rates:
            stats["heart_rate"]["average"] = sum(heart_rates) / len(heart_rates)
            stats["heart_rate"]["max"] = max(heart_rates)
            stats["heart_rate"]["min"] = min(heart_rates)
        
        # 수면 시간 통계
        sleep_hours_list = [data.sleep_hours for data in health_data_list if data.sleep_hours]
        if sleep_hours_list:
            stats["sleep"]["total_hours"] = sum(sleep_hours_list)
            stats["sleep"]["average_hours"] = sum(sleep_hours_list) / len(sleep_hours_list)
    
    # 루틴 실행 통계
    executions = db.query(RoutineExecution).filter(
        and_(
            RoutineExecution.user_id == user_id,
            RoutineExecution.date >= start_date,
            RoutineExecution.date <= end_date
        )
    ).all()
    
    stats["routine_completion"]["total_executions"] = len(executions)
    stats["routine_completion"]["completed"] = sum(1 for e in executions if e.completed)
    if executions:
        stats["routine_completion"]["completion_rate"] = (
            stats["routine_completion"]["completed"] / len(executions) * 100
        )
    
    return stats


def generate_report_summary(stats: Dict[str, Any], report_type: ReportType) -> str:
    """리포트 요약 텍스트 생성"""
    summary_parts = []
    
    if report_type == ReportType.WEEKLY:
        summary_parts.append(f"이번 주 {stats['data_days']}일간의 건강 데이터를 분석했습니다.")
    else:
        summary_parts.append(f"이번 달 {stats['data_days']}일간의 건강 데이터를 분석했습니다.")
    
    # 걸음 수 평가
    avg_steps = stats["steps"]["average"]
    if avg_steps >= 7000:
        summary_parts.append(f"평균 걸음 수는 {avg_steps:.0f}보로 매우 활발합니다!")
    elif avg_steps >= 3000:
        summary_parts.append(f"평균 걸음 수는 {avg_steps:.0f}보로 적절한 수준입니다.")
    else:
        summary_parts.append(f"평균 걸음 수는 {avg_steps:.0f}보로, 더 많은 활동을 권장합니다.")
    
    # 루틴 완료율 평가
    completion_rate = stats["routine_completion"]["completion_rate"]
    if completion_rate >= 80:
        summary_parts.append(f"루틴 완료율이 {completion_rate:.0f}%로 훌륭합니다!")
    elif completion_rate >= 50:
        summary_parts.append(f"루틴 완료율이 {completion_rate:.0f}%입니다. 조금 더 노력해보세요!")
    elif completion_rate > 0:
        summary_parts.append(f"루틴 완료율이 {completion_rate:.0f}%입니다. 꾸준한 실천이 중요합니다.")
    else:
        summary_parts.append("루틴을 시작해보세요!")
    
    return " ".join(summary_parts)


@router.get("/weekly", response_model=HealthReportResponse)
def get_weekly_report(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """주간 리포트 조회/생성"""
    # 이번 주 시작일과 종료일 계산 (월요일 ~ 일요일)
    today = date.today()
    days_since_monday = today.weekday()
    start_date = today - timedelta(days=days_since_monday)
    end_date = start_date + timedelta(days=6)
    
    # 기존 리포트 확인
    existing_report = db.query(HealthReport).filter(
        and_(
            HealthReport.user_id == current_user.id,
            HealthReport.report_type == ReportType.WEEKLY,
            HealthReport.start_date == start_date,
            HealthReport.end_date == end_date
        )
    ).first()
    
    if existing_report:
        return existing_report
    
    # 새 리포트 생성
    statistics = generate_report_statistics(db, current_user.id, start_date, end_date)
    summary = generate_report_summary(statistics, ReportType.WEEKLY)
    
    new_report = HealthReport(
        user_id=current_user.id,
        report_type=ReportType.WEEKLY,
        start_date=start_date,
        end_date=end_date,
        summary=summary,
        statistics=statistics
    )
    db.add(new_report)
    db.commit()
    db.refresh(new_report)
    
    return new_report


@router.get("/monthly", response_model=HealthReportResponse)
def get_monthly_report(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """월간 리포트 조회/생성"""
    # 이번 달 시작일과 종료일 계산
    today = date.today()
    start_date = date(today.year, today.month, 1)
    
    # 다음 달 첫 날 계산
    if today.month == 12:
        next_month = date(today.year + 1, 1, 1)
    else:
        next_month = date(today.year, today.month + 1, 1)
    
    end_date = next_month - timedelta(days=1)
    
    # 기존 리포트 확인
    existing_report = db.query(HealthReport).filter(
        and_(
            HealthReport.user_id == current_user.id,
            HealthReport.report_type == ReportType.MONTHLY,
            HealthReport.start_date == start_date,
            HealthReport.end_date == end_date
        )
    ).first()
    
    if existing_report:
        return existing_report
    
    # 새 리포트 생성
    statistics = generate_report_statistics(db, current_user.id, start_date, end_date)
    summary = generate_report_summary(statistics, ReportType.MONTHLY)
    
    new_report = HealthReport(
        user_id=current_user.id,
        report_type=ReportType.MONTHLY,
        start_date=start_date,
        end_date=end_date,
        summary=summary,
        statistics=statistics
    )
    db.add(new_report)
    db.commit()
    db.refresh(new_report)
    
    return new_report

