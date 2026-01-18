import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { routineAPI } from '../services/api';
import type { Routine } from '../types';
import '../App.css';

const RoutineDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchRoutine = async () => {
      if (!id) return;
      try {
        const data = await routineAPI.getRoutine(parseInt(id));
        setRoutine(data);
      } catch (error) {
        console.error('루틴 로딩 실패:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRoutine();
  }, [id]);

  const handleExecute = async () => {
    if (!routine || !id) return;

    setExecuting(true);
    setSuccess(false);

    try {
      const today = new Date().toISOString().split('T')[0];
      await routineAPI.recordExecution(parseInt(id), today, true);
      setSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (error) {
      console.error('루틴 실행 기록 실패:', error);
      alert('루틴 실행 기록에 실패했습니다');
    } finally {
      setExecuting(false);
    }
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

  if (!routine) {
    return (
      <div className="app">
        <div className="container">
          <div>루틴을 찾을 수 없습니다.</div>
          <Link to="/">홈으로 돌아가기</Link>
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
        <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>
          <h2 style={{ margin: 0 }}>← Smart Life Care</h2>
        </Link>
      </nav>

      <div className="container">
        <div className="card">
          <h1 style={{ marginBottom: '20px' }}>{routine.name}</h1>

          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
              <span style={{
                padding: '6px 12px',
                backgroundColor: '#e3f2fd',
                borderRadius: '4px',
                fontSize: '14px',
              }}>
                {routine.category === 'exercise' ? '운동' :
                 routine.category === 'stretching' ? '스트레칭' : '생활'}
              </span>
              <span style={{
                padding: '6px 12px',
                backgroundColor: '#f3e5f5',
                borderRadius: '4px',
                fontSize: '14px',
              }}>
                {routine.difficulty === 'easy' ? '쉬움' :
                 routine.difficulty === 'medium' ? '보통' : '어려움'}
              </span>
              {routine.duration_minutes && (
                <span style={{
                  padding: '6px 12px',
                  backgroundColor: '#e8f5e9',
                  borderRadius: '4px',
                  fontSize: '14px',
                }}>
                  {routine.duration_minutes}분 소요
                </span>
              )}
            </div>

            {routine.description && (
              <div style={{
                padding: '15px',
                backgroundColor: '#f9f9f9',
                borderRadius: '8px',
                marginBottom: '20px',
                lineHeight: '1.6',
              }}>
                {routine.description}
              </div>
            )}
          </div>

          {success ? (
            <div style={{
              padding: '15px',
              backgroundColor: '#d4edda',
              color: '#155724',
              borderRadius: '8px',
              textAlign: 'center',
              marginBottom: '20px',
            }}>
              루틴을 완료했습니다! 홈으로 이동합니다...
            </div>
          ) : (
            <button
              onClick={handleExecute}
              className="btn btn-primary"
              style={{ width: '100%', fontSize: '18px', padding: '15px' }}
              disabled={executing}
            >
              {executing ? '처리 중...' : '루틴 완료하기'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoutineDetail;

