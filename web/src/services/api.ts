import axios from 'axios';
import type { 
  User, 
  Token, 
  HealthData, 
  HealthDataSummary, 
  Routine, 
  RoutineExecution,
  HealthReport 
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터: 토큰 추가
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 응답 인터셉터: 토큰 갱신 처리
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refresh_token: refreshToken,
          });

          const { access_token, refresh_token } = response.data;
          localStorage.setItem('access_token', access_token);
          localStorage.setItem('refresh_token', refresh_token);

          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  signup: async (email: string, password: string, fullName?: string): Promise<User> => {
    const response = await api.post('/auth/signup', {
      email,
      password,
      full_name: fullName,
    });
    return response.data;
  },

  login: async (email: string, password: string): Promise<Token> => {
    const formData = new FormData();
    formData.append('username', email);
    formData.append('password', password);
    
    const response = await api.post('/auth/login', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    localStorage.setItem('access_token', response.data.access_token);
    localStorage.setItem('refresh_token', response.data.refresh_token);
    
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// Health Data API
export const healthAPI = {
  createHealthData: async (data: {
    date: string;
    steps?: number;
    heart_rate?: number;
    sleep_hours?: number;
    weight?: number;
  }): Promise<HealthData> => {
    const response = await api.post('/health/data', data);
    return response.data;
  },

  getHealthData: async (period: 'today' | 'week' | 'month'): Promise<HealthData[]> => {
    const response = await api.get('/health/data', {
      params: { period },
    });
    return response.data;
  },

  getTodaySummary: async (): Promise<HealthDataSummary> => {
    const response = await api.get('/health/data/summary');
    return response.data;
  },
};

// Routine API
export const routineAPI = {
  getRecommended: async (limit: number = 5): Promise<Routine[]> => {
    const response = await api.get('/routine/recommend', {
      params: { limit },
    });
    return response.data;
  },

  getRoutine: async (routineId: number): Promise<Routine> => {
    const response = await api.get(`/routine/${routineId}`);
    return response.data;
  },

  recordExecution: async (routineId: number, date: string, completed: boolean = true): Promise<RoutineExecution> => {
    const response = await api.post('/routine/run', {
      routine_id: routineId,
      date,
      completed,
    });
    return response.data;
  },

  getHistory: async (startDate: string, endDate?: string): Promise<RoutineExecution[]> => {
    const response = await api.get('/routine/history', {
      params: {
        start_date: startDate,
        end_date: endDate,
      },
    });
    return response.data;
  },
};

// Report API
export const reportAPI = {
  getWeeklyReport: async (): Promise<HealthReport> => {
    const response = await api.get('/report/weekly');
    return response.data;
  },

  getMonthlyReport: async (): Promise<HealthReport> => {
    const response = await api.get('/report/monthly');
    return response.data;
  },
};

