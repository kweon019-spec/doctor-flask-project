from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base
from app.api import auth, health, routine, report, admin

# 데이터베이스 테이블 생성
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Smart Life Care API",
    description="건강 데이터 기반 맞춤형 루틴 제공 서비스 API",
    version="1.0.0"
)

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API 라우터 등록
app.include_router(auth.router, prefix="/auth", tags=["인증"])
app.include_router(health.router, prefix="/health", tags=["건강 데이터"])
app.include_router(routine.router, prefix="/routine", tags=["루틴"])
app.include_router(report.router, prefix="/report", tags=["리포트"])
app.include_router(admin.router, prefix="/admin", tags=["관리자"])


@app.get("/")
def root():
    return {"message": "Smart Life Care API", "version": "1.0.0"}

