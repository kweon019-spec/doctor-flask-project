from typing import List
from sqlalchemy.orm import Session
from app.models.routine import Routine, RoutineCategory, RoutineDifficulty
from app.models.health_data import HealthData
from app.models.user import User
from datetime import date, timedelta


def recommend_routines(
    db: Session,
    user: User,
    limit: int = 5
) -> List[Routine]:
    """
    사용자 기반 루틴 추천 알고리즘
    
    조건:
    - 나이
    - 최근 활동량 (걸음 수)
    - 최근 건강 데이터
    """
    # 최근 7일간의 건강 데이터 조회
    week_ago = date.today() - timedelta(days=7)
    recent_health_data = db.query(HealthData).filter(
        HealthData.user_id == user.id,
        HealthData.date >= week_ago
    ).all()
    
    # 평균 걸음 수 계산
    avg_steps = 0
    if recent_health_data:
        total_steps = sum(data.steps for data in recent_health_data)
        avg_steps = total_steps / len(recent_health_data)
    
    # 활동량 레벨 결정
    if avg_steps < 3000:
        activity_level = "low"
    elif avg_steps < 7000:
        activity_level = "medium"
    else:
        activity_level = "high"
    
    # 나이 기반 추천
    if user.age:
        if user.age < 30:
            preferred_difficulty = RoutineDifficulty.MEDIUM
        elif user.age < 50:
            preferred_difficulty = RoutineDifficulty.MEDIUM
        else:
            preferred_difficulty = RoutineDifficulty.EASY
    else:
        preferred_difficulty = RoutineDifficulty.MEDIUM
    
    # 활동량이 낮으면 쉬운 루틴 추천
    if activity_level == "low":
        preferred_difficulty = RoutineDifficulty.EASY
    
    # 루틴 추천 쿼리
    query = db.query(Routine).filter(Routine.is_active == True)
    
    # 난이도 필터링
    if activity_level == "low":
        query = query.filter(Routine.difficulty == RoutineDifficulty.EASY)
    elif activity_level == "medium":
        query = query.filter(
            Routine.difficulty.in_([RoutineDifficulty.EASY, RoutineDifficulty.MEDIUM])
        )
    # high일 때는 모든 난이도 포함
    
    # 카테고리 우선순위: 활동량이 낮으면 운동, 높으면 스트레칭/생활
    if activity_level == "low":
        recommended_routines = query.filter(
            Routine.category == RoutineCategory.EXERCISE
        ).limit(limit).all()
        
        # 부족하면 다른 카테고리 추가
        if len(recommended_routines) < limit:
            remaining = limit - len(recommended_routines)
            other_routines = query.filter(
                Routine.category != RoutineCategory.EXERCISE
            ).limit(remaining).all()
            recommended_routines.extend(other_routines)
    else:
        # 활동량이 높으면 다양한 카테고리 추천
        recommended_routines = query.limit(limit).all()
    
    # 결과가 부족하면 모든 활성 루틴에서 선택
    if len(recommended_routines) < limit:
        all_routines = db.query(Routine).filter(
            Routine.is_active == True
        ).limit(limit).all()
        recommended_routines = all_routines[:limit]
    
    return recommended_routines

