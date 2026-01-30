
export type FocusMode = 'Deep Work' | 'Study' | 'Social Detox';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  sessionId?: string;
  createdAt: number;
}

export interface BlockedApp {
  id: string;
  name: string;
  icon: string;
  isBlocked: boolean;
  isScheduled: boolean;
  startTime?: string;
  endTime?: string;
}

export interface FocusSession {
  id: string;
  startTime: number;
  duration: number;
  remainingSeconds: number;
  mode: FocusMode;
  promise: string;
  status: 'active' | 'completed' | 'paused';
  distractionCount: number;
}

export interface UserStats {
  streak: number;
  emergencyUnlocks: number;
  totalFocusTime: number;
  bestDay: string;
  worstDay: string;
  weeklyProgress: { day: string; minutes: number }[];
}

export type ViewState = 'onboarding' | 'dashboard' | 'setup' | 'active' | 'summary' | 'stats' | 'blocker' | 'settings';

export interface AICoachMessage {
  plan: string;
  motivation: string;
  timestamp: number;
}
