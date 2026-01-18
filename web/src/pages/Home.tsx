import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { healthAPI, routineAPI } from '../services/api';
import type { HealthDataSummary, Routine } from '../types';
import '../App.css';

const Home: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState<HealthDataSummary | null>(null);
  const [recommendedRoutines, setRecommendedRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryData, routinesData] = await Promise.all([
          healthAPI.getTodaySummary(),
          routineAPI.getRecommended(5),
        ]);
        setSummary(summaryData);
        setRecommendedRoutines(routinesData);
      } catch (error) {
        console.error('데이터 로딩 실패:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="app">
        <div className="container">
          <div>로딩 중...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <nav style={{
        backgroundColor: '#007bff',
        color: 'white',
        padding: '15px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h2 style={{ margin: 0 }}>Smart Life Care</h2>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <Link to="/report" style={{ color: 'white', textDecoration: 'none' }}>리포트</Link>
          <Link to="/profile" style={{ color: 'white', textDecoration: 'none' }}>프로필</Link>
          <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '5px 15px' }}>
            로그아웃
          </button>
        </div>
      </nav>

      <div className="container">
        <h1 style={{ marginTop: '20px', marginBottom: '20px' }}>
          안녕하세요, {user?.full_name || user?.email}님!
        </h1>

        {/* 건강 데이터 요약 */}
        <div className="card">
          <h2 style={{ marginBottom: '15px' }}>오늘의 건강 데이터</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
            <div>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>걸음 수</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
                {summary?.steps.toLocaleString() || 0}보
              </div>
            </div>
            <div>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>심박수</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
                {summary?.heart_rate ? `${summary.heart_rate} bpm` : '-'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>수면 시간</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
                {summary?.sleep_hours ? `${summary.sleep_hours}시간` : '-'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>체중</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
                {summary?.weight ? `${summary.weight}kg` : '-'}
              </div>
            </div>
          </div>
        </div>

        {/* 추천 루틴 */}
        <div className="card">
          <h2 style={{ marginBottom: '15px' }}>추천 루틴</h2>
          {recommendedRoutines.length === 0 ? (
            <p>추천할 루틴이 없습니다.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '15px' }}>
              {recommendedRoutines.map((routine) => (
                <div
                  key={routine.id}
                  style={{
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    padding: '15px',
                    cursor: 'pointer',
                    transition: 'transform 0.2s',
                  }}
                  onClick={() => navigate(`/routine/${routine.id}`)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <h3 style={{ marginBottom: '10px', fontSize: '18px' }}>{routine.name}</h3>
                  <p style={{ fontSize: '14px', color: '#666', marginBottom: '10px' }}>
                    {routine.description || '설명 없음'}
                  </p>
                  <div style={{ display: 'flex', gap: '10px', fontSize: '12px' }}>
                    <span style={{
                      padding: '4px 8px',
                      backgroundColor: '#e3f2fd',
                      borderRadius: '4px',
                    }}>
                      {routine.category === 'exercise' ? '운동' : 
                       routine.category === 'stretching' ? '스트레칭' : '생활'}
                    </span>
                    <span style={{
                      padding: '4px 8px',
                      backgroundColor: '#f3e5f5',
                      borderRadius: '4px',
                    }}>
                      {routine.difficulty === 'easy' ? '쉬움' :
                       routine.difficulty === 'medium' ? '보통' : '어려움'}
                    </span>
                    {routine.duration_minutes && (
                      <span style={{
                        padding: '4px 8px',
                        backgroundColor: '#e8f5e9',
                        borderRadius: '4px',
                      }}>
                        {routine.duration_minutes}분
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;

