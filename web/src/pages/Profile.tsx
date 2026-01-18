import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../App.css';

const Profile: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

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
          <h1 style={{ marginBottom: '20px' }}>프로필</h1>

          <div style={{ marginBottom: '20px' }}>
            <div style={{ marginBottom: '15px' }}>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>이메일</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{user?.email}</div>
            </div>

            {user?.full_name && (
              <div style={{ marginBottom: '15px' }}>
                <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>이름</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{user.full_name}</div>
              </div>
            )}

            {user?.age && (
              <div style={{ marginBottom: '15px' }}>
                <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>나이</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{user.age}세</div>
              </div>
            )}

            <div style={{ marginBottom: '15px' }}>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>권한</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
                {user?.role === 'admin' ? '관리자' : '일반 사용자'}
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="btn btn-secondary"
            style={{ width: '100%' }}
          >
            로그아웃
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;

