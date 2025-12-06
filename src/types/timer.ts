export interface TimerSession {
  id: string;
  startTime: string;
  endTime: string;
  duration: number; // in seconds
  description: string;
  date: string; // YYYY-MM-DD format for grouping by day
}

export interface TimerState {
  isRunning: boolean;
  isPaused: boolean;
  startTime: number | null;
  pausedTime: number; // accumulated paused duration
  elapsed: number; // current elapsed time in seconds
}

export interface DailyTimerStats {
  date: string;
  totalSeconds: number;
  sessionCount: number;
  formattedTime: string;
}

export interface TimerProductivityStats {
  totalTime: number;
  averageTime: number;
  sessionCount: number;
  trend: number; // percentage change compared to previous period
}
