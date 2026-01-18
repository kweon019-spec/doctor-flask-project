/**
 * Smart Life Care - Design Prototype
 * Pure JavaScript for UI/UX prototyping
 */

// ============================================
// Mock Data for Design Prototyping
// ============================================

const mockUser = {
  email: 'user@example.com',
  full_name: '홍길동',
  age: 32,
  role: 'user'
};

const mockHealthSummary = {
  steps: 8234,
  heart_rate: 72,
  sleep_hours: 7.5,
  weight: 68.5,
  measured_at: {
    steps: new Date(Date.now() - 30 * 60 * 1000), // 30분 전
    heart_rate: new Date(Date.now() - 15 * 60 * 1000), // 15분 전
    sleep_hours: new Date().setHours(7, 30, 0, 0), // 오늘 오전 7:30
    weight: new Date().setHours(6, 45, 0, 0) // 오늘 오전 6:45
  }
};

const mockRoutines = [
  {
    id: 1,
    name: '아침 스트레칭',
    description: '하루를 상쾌하게 시작하는 10분 스트레칭 루틴입니다. 목, 어깨, 허리 순으로 진행합니다.',
    category: 'stretching',
    difficulty: 'easy',
    duration_minutes: 10
  },
  {
    id: 2,
    name: '점심 산책',
    description: '소화를 돕고 오후 집중력을 높이는 가벼운 산책입니다.',
    category: 'exercise',
    difficulty: 'easy',
    duration_minutes: 20
  },
  {
    id: 3,
    name: '코어 운동',
    description: '복부와 허리 근력을 강화하는 중급 운동 루틴입니다.',
    category: 'exercise',
    difficulty: 'medium',
    duration_minutes: 15
  },
  {
    id: 4,
    name: '저녁 요가',
    description: '하루의 피로를 풀고 숙면을 돕는 릴렉스 요가입니다.',
    category: 'stretching',
    difficulty: 'easy',
    duration_minutes: 20
  },
  {
    id: 5,
    name: 'HIIT 운동',
    description: '짧은 시간에 최대 효과를 내는 고강도 인터벌 트레이닝입니다.',
    category: 'exercise',
    difficulty: 'hard',
    duration_minutes: 25
  }
];

const mockReport = {
  start_date: '2024-12-08',
  end_date: '2024-12-14',
  summary: '이번 주 걸음 수 목표를 85% 달성했습니다. 평균 수면 시간이 지난주 대비 30분 증가했으며, 루틴 완료율도 향상되었습니다. 규칙적인 운동 습관이 잘 유지되고 있습니다!',
  statistics: {
    steps: {
      total: 52340,
      average: 7477,
      max: 12450,
      min: 3200
    },
    heart_rate: {
      average: 71,
      max: 142,
      min: 58
    },
    sleep: {
      total_hours: 49,
      average_hours: 7.0
    },
    routine_completion: {
      completed: 18,
      total_executions: 21,
      completion_rate: 85.7
    }
  }
};

// ============================================
// Utility Functions
// ============================================

/**
 * Format number with locale
 */
function formatNumber(num) {
  return num.toLocaleString('ko-KR');
}

/**
 * Get category display name
 */
function getCategoryName(category) {
  const names = {
    'exercise': '운동',
    'stretching': '스트레칭',
    'lifestyle': '생활'
  };
  return names[category] || category;
}

/**
 * Get difficulty display name
 */
function getDifficultyName(difficulty) {
  const names = {
    'easy': '쉬움',
    'medium': '보통',
    'hard': '어려움'
  };
  return names[difficulty] || difficulty;
}

/**
 * Format date range
 */
function formatDateRange(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const options = { month: 'long', day: 'numeric' };
  return `${start.toLocaleDateString('ko-KR', options)} ~ ${end.toLocaleDateString('ko-KR', options)}`;
}

/**
 * Format relative time (e.g., "5분 전", "1시간 전")
 */
function formatRelativeTime(date) {
  const now = new Date();
  const target = new Date(date);
  const diffMs = now - target;
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  
  if (diffMins < 1) return '방금 전';
  if (diffMins < 60) return `${diffMins}분 전`;
  if (diffHours < 24) return `${diffHours}시간 전`;
  return target.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
}

/**
 * Format time (e.g., "오전 7:30")
 */
function formatTime(date) {
  const target = new Date(date);
  return target.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit', hour12: true });
}

/**
 * Show loading state
 */
function showLoading(element) {
  element.innerHTML = '<div class="loading">로딩 중...</div>';
}

/**
 * Simulate async data loading
 */
function simulateLoading(callback, delay = 500) {
  setTimeout(callback, delay);
}

// ============================================
// Page Handlers
// ============================================

/**
 * Initialize login page
 */
function initLoginPage() {
  const form = document.getElementById('loginForm');
  const errorAlert = document.getElementById('errorAlert');
  const submitBtn = document.getElementById('submitBtn');
  
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    // Show loading state
    submitBtn.textContent = '로그인 중...';
    submitBtn.disabled = true;
    
    // Simulate login
    simulateLoading(() => {
      // For demo, always succeed
      if (email && password) {
        window.location.href = 'home.html';
      } else {
        errorAlert.style.display = 'flex';
        errorAlert.querySelector('span').textContent = '이메일과 비밀번호를 입력해주세요.';
        submitBtn.textContent = '로그인';
        submitBtn.disabled = false;
      }
    }, 1000);
  });
}

/**
 * Initialize signup page
 */
function initSignupPage() {
  const form = document.getElementById('signupForm');
  const errorAlert = document.getElementById('errorAlert');
  const submitBtn = document.getElementById('submitBtn');
  
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (password !== confirmPassword) {
      errorAlert.style.display = 'flex';
      errorAlert.querySelector('span').textContent = '비밀번호가 일치하지 않습니다.';
      return;
    }
    
    if (password.length < 6) {
      errorAlert.style.display = 'flex';
      errorAlert.querySelector('span').textContent = '비밀번호는 최소 6자 이상이어야 합니다.';
      return;
    }
    
    submitBtn.textContent = '가입 중...';
    submitBtn.disabled = true;
    
    simulateLoading(() => {
      window.location.href = 'home.html';
    }, 1000);
  });
}

/**
 * Initialize home page
 */
function initHomePage() {
  const userName = document.getElementById('userName');
  const statsGrid = document.getElementById('statsGrid');
  const routineGrid = document.getElementById('routineGrid');
  const lastSync = document.getElementById('lastSync');
  
  if (userName) {
    userName.textContent = mockUser.full_name || mockUser.email;
  }
  
  // Show last sync time
  if (lastSync) {
    const latestMeasurement = Math.max(
      new Date(mockHealthSummary.measured_at.steps).getTime(),
      new Date(mockHealthSummary.measured_at.heart_rate).getTime()
    );
    lastSync.innerHTML = `🔄 마지막 동기화: ${formatRelativeTime(latestMeasurement)}`;
  }
  
  // Render health stats
  if (statsGrid) {
    statsGrid.innerHTML = `
      <div class="stat-card fade-in stagger-1">
        <div class="stat-left">
          <div class="stat-icon">👟</div>
          <div class="stat-label">걸음 수</div>
        </div>
        <div class="stat-right">
          <div class="stat-value">${formatNumber(mockHealthSummary.steps)}<span class="stat-unit">보</span></div>
          <div class="stat-time">${formatRelativeTime(mockHealthSummary.measured_at.steps)}</div>
        </div>
      </div>
      <div class="stat-card fade-in stagger-2">
        <div class="stat-left">
          <div class="stat-icon">❤️</div>
          <div class="stat-label">심박수</div>
        </div>
        <div class="stat-right">
          <div class="stat-value">${mockHealthSummary.heart_rate}<span class="stat-unit">bpm</span></div>
          <div class="stat-time">${formatRelativeTime(mockHealthSummary.measured_at.heart_rate)}</div>
        </div>
      </div>
      <div class="stat-card fade-in stagger-3">
        <div class="stat-left">
          <div class="stat-icon">😴</div>
          <div class="stat-label">수면 시간</div>
        </div>
        <div class="stat-right">
          <div class="stat-value">${mockHealthSummary.sleep_hours}<span class="stat-unit">시간</span></div>
          <div class="stat-time">${formatTime(mockHealthSummary.measured_at.sleep_hours)} 기상</div>
        </div>
      </div>
      <div class="stat-card fade-in stagger-4">
        <div class="stat-left">
          <div class="stat-icon">⚖️</div>
          <div class="stat-label">체중</div>
        </div>
        <div class="stat-right">
          <div class="stat-value">${mockHealthSummary.weight}<span class="stat-unit">kg</span></div>
          <div class="stat-time">${formatTime(mockHealthSummary.measured_at.weight)} 측정</div>
        </div>
      </div>
    `;
  }
  
  // Render routine cards
  if (routineGrid) {
    routineGrid.innerHTML = mockRoutines.map((routine, index) => `
      <div class="routine-card fade-in stagger-${index + 1}" onclick="window.location.href='routine.html?id=${routine.id}'">
        <h3 class="routine-card__title">${routine.name}</h3>
        <p class="routine-card__desc">${routine.description}</p>
        <div class="routine-tags">
          <span class="tag tag--category">${getCategoryName(routine.category)}</span>
          <span class="tag tag--difficulty">${getDifficultyName(routine.difficulty)}</span>
          <span class="tag tag--duration">⏱ ${routine.duration_minutes}분</span>
        </div>
      </div>
    `).join('');
  }
}

/**
 * Initialize routine detail page
 */
function initRoutinePage() {
  const routineTitle = document.getElementById('routineTitle');
  const routineContent = document.getElementById('routineContent');
  const completeBtn = document.getElementById('completeBtn');
  const successAlert = document.getElementById('successAlert');
  
  // Get routine ID from URL
  const params = new URLSearchParams(window.location.search);
  const routineId = parseInt(params.get('id')) || 1;
  
  const routine = mockRoutines.find(r => r.id === routineId) || mockRoutines[0];
  
  if (routineTitle) {
    routineTitle.textContent = routine.name;
  }
  
  if (routineContent) {
    routineContent.innerHTML = `
      <div class="routine-tags mb-3">
        <span class="tag tag--category">${getCategoryName(routine.category)}</span>
        <span class="tag tag--difficulty">${getDifficultyName(routine.difficulty)}</span>
        <span class="tag tag--duration">⏱ ${routine.duration_minutes}분 소요</span>
      </div>
      
      <div style="padding: 1.5rem; background: var(--gray-50); border-radius: var(--radius-md); margin-bottom: 1.5rem; line-height: 1.8;">
        ${routine.description}
      </div>
    `;
  }
  
  if (completeBtn) {
    completeBtn.addEventListener('click', () => {
      completeBtn.textContent = '처리 중...';
      completeBtn.disabled = true;
      
      simulateLoading(() => {
        completeBtn.style.display = 'none';
        successAlert.style.display = 'flex';
        
        setTimeout(() => {
          window.location.href = 'home.html';
        }, 2000);
      }, 1000);
    });
  }
}

/**
 * Initialize report page
 */
function initReportPage() {
  const weeklyTab = document.getElementById('weeklyTab');
  const monthlyTab = document.getElementById('monthlyTab');
  const reportContent = document.getElementById('reportContent');
  
  function renderReport(type) {
    const report = mockReport;
    const stats = report.statistics;
    
    reportContent.innerHTML = `
      <div class="card fade-in">
        <div class="card__header">
          <h1 class="card__title">${type === 'weekly' ? '주간' : '월간'} 건강 리포트</h1>
          <p class="card__subtitle">${formatDateRange(report.start_date, report.end_date)}</p>
        </div>
        
        <div style="padding: 1.25rem; background: linear-gradient(135deg, #dbeafe 0%, #e0e7ff 100%); border-radius: var(--radius-md); margin-bottom: 2rem; line-height: 1.8;">
          <h3 style="margin-bottom: 0.5rem; color: var(--gray-800);">📊 요약</h3>
          <p style="color: var(--gray-700);">${report.summary}</p>
        </div>
        
        <div class="section">
          <h3 class="section__title">👟 걸음 수 통계</h3>
          <div class="chart-container">
            <div class="chart-placeholder">
              📈 차트가 여기에 표시됩니다<br>
              <small>(실제 구현 시 Chart.js 등 사용)</small>
            </div>
          </div>
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-label">총 걸음 수</div>
              <div class="stat-value">${formatNumber(stats.steps.total)}<span class="stat-unit">보</span></div>
            </div>
            <div class="stat-card">
              <div class="stat-label">평균 걸음 수</div>
              <div class="stat-value">${formatNumber(Math.round(stats.steps.average))}<span class="stat-unit">보</span></div>
            </div>
            <div class="stat-card">
              <div class="stat-label">최대 걸음 수</div>
              <div class="stat-value">${formatNumber(stats.steps.max)}<span class="stat-unit">보</span></div>
            </div>
          </div>
        </div>
        
        <div class="section">
          <h3 class="section__title">❤️ 심박수 통계</h3>
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-label">평균 심박수</div>
              <div class="stat-value">${stats.heart_rate.average}<span class="stat-unit">bpm</span></div>
            </div>
            <div class="stat-card">
              <div class="stat-label">최대 심박수</div>
              <div class="stat-value">${stats.heart_rate.max}<span class="stat-unit">bpm</span></div>
            </div>
            <div class="stat-card">
              <div class="stat-label">최소 심박수</div>
              <div class="stat-value">${stats.heart_rate.min}<span class="stat-unit">bpm</span></div>
            </div>
          </div>
        </div>
        
        <div class="section">
          <h3 class="section__title">😴 수면 통계</h3>
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-label">총 수면 시간</div>
              <div class="stat-value">${Math.round(stats.sleep.total_hours)}<span class="stat-unit">시간</span></div>
            </div>
            <div class="stat-card">
              <div class="stat-label">평균 수면 시간</div>
              <div class="stat-value">${stats.sleep.average_hours.toFixed(1)}<span class="stat-unit">시간</span></div>
            </div>
          </div>
        </div>
        
        <div class="section">
          <h3 class="section__title">✅ 루틴 완료율</h3>
          <div style="padding: 1.5rem; background: var(--gray-50); border-radius: var(--radius-md);">
            <div class="d-flex justify-between mb-2">
              <span>완료율</span>
              <span style="font-weight: 600;">${Math.round(stats.routine_completion.completion_rate)}%</span>
            </div>
            <div class="progress">
              <div class="progress__bar" style="width: ${stats.routine_completion.completion_rate}%"></div>
            </div>
            <p style="margin-top: 1rem; font-size: 0.875rem; color: var(--gray-500);">
              완료: ${stats.routine_completion.completed} / 전체: ${stats.routine_completion.total_executions}
            </p>
          </div>
        </div>
      </div>
    `;
  }
  
  if (weeklyTab && monthlyTab) {
    weeklyTab.addEventListener('click', () => {
      weeklyTab.classList.add('active');
      monthlyTab.classList.remove('active');
      renderReport('weekly');
    });
    
    monthlyTab.addEventListener('click', () => {
      monthlyTab.classList.add('active');
      weeklyTab.classList.remove('active');
      renderReport('monthly');
    });
    
    // Initial render
    renderReport('weekly');
  }
}

/**
 * Initialize profile page
 */
function initProfilePage() {
  const profileContent = document.getElementById('profileContent');
  
  if (profileContent) {
    profileContent.innerHTML = `
      <div class="profile-header">
        <div class="profile-avatar">
          ${mockUser.full_name ? mockUser.full_name.charAt(0) : '👤'}
        </div>
        <div class="profile-info">
          <h2 class="profile-name">${mockUser.full_name || '사용자'}</h2>
          <p class="profile-email">${mockUser.email}</p>
        </div>
      </div>
      
      <div class="profile-details">
        <div class="profile-item">
          <span class="profile-item__label">이메일</span>
          <span class="profile-item__value">${mockUser.email}</span>
        </div>
        ${mockUser.full_name ? `
        <div class="profile-item">
          <span class="profile-item__label">이름</span>
          <span class="profile-item__value">${mockUser.full_name}</span>
        </div>
        ` : ''}
        ${mockUser.age ? `
        <div class="profile-item">
          <span class="profile-item__label">나이</span>
          <span class="profile-item__value">${mockUser.age}세</span>
        </div>
        ` : ''}
        <div class="profile-item">
          <span class="profile-item__label">권한</span>
          <span class="profile-item__value">${mockUser.role === 'admin' ? '관리자' : '일반 사용자'}</span>
        </div>
      </div>
    `;
  }
  
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      window.location.href = 'index.html';
    });
  }
}

/**
 * Handle logout
 */
function handleLogout() {
  window.location.href = 'index.html';
}

// ============================================
// DOM Ready
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  // Detect current page and initialize
  const path = window.location.pathname;
  const page = path.split('/').pop().replace('.html', '') || 'index';
  
  switch (page) {
    case 'index':
      initLoginPage();
      break;
    case 'signup':
      initSignupPage();
      break;
    case 'home':
      initHomePage();
      break;
    case 'routine':
      initRoutinePage();
      break;
    case 'report':
      initReportPage();
      break;
    case 'profile':
      initProfilePage();
      break;
  }
  
  // Bind logout buttons
  document.querySelectorAll('.logout-btn').forEach(btn => {
    btn.addEventListener('click', handleLogout);
  });
});

