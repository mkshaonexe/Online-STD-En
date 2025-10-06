
export interface User {
  id: string;
  name: string;
  email: string;
  avatar_url?: string;
  theme_preference: ThemeType;
  bio?: string;
  isPrivate?: boolean;
  coverPhoto?: string;
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
    website?: string;
  };
}

export interface Subject {
  id: string;
  name: string;
  user_id: string;
  created_at: string;
}

export interface StudySession {
  id: string;
  user_id: string;
  subject_id: string;
  start_time: string;
  end_time?: string;
  duration_minutes?: number;
  pomodoro_cycles?: number;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  due_date?: string;
  priority: 'low' | 'medium' | 'high';
  is_completed: boolean;
  completed_at?: string;
  created_at: string;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  created_by: string;
  member_count: number;
  created_at: string;
}

export interface LeaderboardEntry {
  user_id: string;
  name: string;
  total_minutes: number;
  rank: number;
  avatar_url?: string;
}

export type ThemeType = 'dark' | 'modern' | 'blue' | 'green' | 'sunrise' | 'orange' | 'ash';

export type PomodoroState = 'idle' | 'running' | 'paused' | 'break';
