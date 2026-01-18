import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { reportAPI } from '../services/api';
import type { HealthReport } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import '../App.css';

const Report: React.FC = () => {
  const [reportType, setReportType] = useState<'weekly' | 'monthly'>('weekly');
  const [report, setReport] = useState<HealthReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      setLoading(true);
      try {
        const data = reportType === 'weekly'
          ? await reportAPI.getWeeklyReport()
          : await reportAPI.getMonthlyReport();
        setReport(data);
      } catch (error) {
        console.error('리포트 로딩 실패:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [reportType]);

  if (loading) {
    return (
      <div className="app">
        <div className="container">
          <div>로딩 중...</div>
        </div>
      </div>
    );
  }

  if (!report || !report.statistics) {
    return (
      <div className="app">
        <div className="container">
          <div>리포트 데이터가 없습니다.</div>
          <Link to="/">홈으로 돌아가기</Link>
        </div>
      </div>
    );
  }

  const stats = report.statistics;

  // 차트 데이터 준비 (예시 - 실제로는 더 많은 데이터가 필요)
  const stepsData = [
    { name: '평균', value: stats.steps.average },
    { name: '최대', value: stats.steps.max },
    { name: '최소', value: stats.steps.min },
  ];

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
        <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setReportType('weekly')}
            className={reportType === 'weekly' ? 'btn btn-primary' : 'btn btn-secondary'}
          >
            주간 리포트
          </button>
          <button
            onClick={() => setReportType('monthly')}
            className={reportType === 'monthly' ? 'btn btn-primary' : 'btn btn-secondary'}
          >
            월간 리포트
          </button>
        </div>

        <div className="card">
          <h1 style={{ marginBottom: '20px' }}>
            {reportType === 'weekly' ? '주간' : '월간'} 건강 리포트
          </h1>
          <p style={{ marginBottom: '20px', color: '#666' }}>
            {new Date(report.start_date).toLocaleDateString('ko-KR')} ~ {new Date(report.end_date).toLocaleDateString('ko-KR')}
          </p>

          {report.summary && (
            <div style={{
              padding: '20px',
              backgroundColor: '#e3f2fd',
              borderRadius: '8px',
              marginBottom: '30px',
              lineHeight: '1.8',
            }}>
              <h3 style={{ marginBottom: '10px' }}>요약</h3>
              <p>{report.summary}</p>
            </div>
          )}

          <div style={{ marginBottom: '30px' }}>
            <h3 style={{ marginBottom: '15px' }}>걸음 수 통계</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stepsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px', marginTop: '20px' }}>
              <div>
                <div style={{ fontSize: '14px', color: '#666' }}>총 걸음 수</div>
                <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                  {stats.steps.total.toLocaleString()}보
                </div>
              </div>
              <div>
                <div style={{ fontSize: '14px', color: '#666' }}>평균 걸음 수</div>
                <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                  {Math.round(stats.steps.average).toLocaleString()}보
                </div>
              </div>
              <div>
                <div style={{ fontSize: '14px', color: '#666' }}>최대 걸음 수</div>
                <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                  {stats.steps.max.toLocaleString()}보
                </div>
              </div>
            </div>
          </div>

          {stats.heart_rate.average > 0 && (
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ marginBottom: '15px' }}>심박수 통계</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px' }}>
                <div>
                  <div style={{ fontSize: '14px', color: '#666' }}>평균 심박수</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                    {Math.round(stats.heart_rate.average)} bpm
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '14px', color: '#666' }}>최대 심박수</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                    {stats.heart_rate.max} bpm
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '14px', color: '#666' }}>최소 심박수</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                    {stats.heart_rate.min} bpm
                  </div>
                </div>
              </div>
            </div>
          )}

          {stats.sleep.average_hours > 0 && (
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ marginBottom: '15px' }}>수면 통계</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px' }}>
                <div>
                  <div style={{ fontSize: '14px', color: '#666' }}>총 수면 시간</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                    {Math.round(stats.sleep.total_hours)}시간
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '14px', color: '#666' }}>평균 수면 시간</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                    {stats.sleep.average_hours.toFixed(1)}시간
                  </div>
                </div>
              </div>
            </div>
          )}

          <div style={{ marginBottom: '30px' }}>
            <h3 style={{ marginBottom: '15px' }}>루틴 완료율</h3>
            <div style={{
              padding: '20px',
              backgroundColor: '#f9f9f9',
              borderRadius: '8px',
            }}>
              <div style={{ marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                  <span>완료율</span>
                  <span>{Math.round(stats.routine_completion.completion_rate)}%</span>
                </div>
                <div style={{
                  width: '100%',
                  height: '20px',
                  backgroundColor: '#e0e0e0',
                  borderRadius: '10px',
                  overflow: 'hidden',
                }}>
                  <div style={{
                    width: `${stats.routine_completion.completion_rate}%`,
                    height: '100%',
                    backgroundColor: '#4caf50',
                    transition: 'width 0.3s',
                  }} />
                </div>
              </div>
              <div style={{ fontSize: '14px', color: '#666', marginTop: '10px' }}>
                완료: {stats.routine_completion.completed} / 전체: {stats.routine_completion.total_executions}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Report;

