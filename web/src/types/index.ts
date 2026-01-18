export interface User {
  id: number;
  email: string;
  full_name: string | null;
  age: number | null;
  role: string;
  is_active: boolean;
}

export interface Token {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface HealthData {
  id: number;
  user_id: number;
  date: string;
  steps: number;
  heart_rate: number | null;
  sleep_hours: number | null;
  weight: number | null;
  created_at: string;
  updated_at: string | null;
}

export interface HealthDataSummary {
  date: string;
  steps: number;
  heart_rate: number | null;
  sleep_hours: number | null;
  weight: number | null;
}

export interface Routine {
  id: number;
  name: string;
  description: string | null;
  category: 'exercise' | 'stretching' | 'lifestyle';
  difficulty: 'easy' | 'medium' | 'hard';
  duration_minutes: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string | null;
}

export interface RoutineExecution {
  id: number;
  user_id: number;
  routine_id: number;
  date: string;
  completed: boolean;
  created_at: string;
  routine: Routine;
}

export interface HealthReport {
  id: number;
  user_id: number;
  report_type: 'weekly' | 'monthly';
  start_date: string;
  end_date: string;
  summary: string | null;
  statistics: {
    total_days: number;
    data_days: number;
    steps: {
      total: number;
      average: number;
      max: number;
      min: number;
    };
    heart_rate: {
      average: number;
      max: number;
      min: number;
    };
    sleep: {
      total_hours: number;
      average_hours: number;
    };
    routine_completion: {
      total_executions: number;
      completed: number;
      completion_rate: number;
    };
  } | null;
  created_at: string;
}

