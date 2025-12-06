export interface Habit {
  id: string;
  name: string;
  description?: string;
  color: string;
  createdAt: string;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string;
  completed: boolean;
  completedAt?: string;
}

export interface DateRange {
  from: Date;
  to: Date;
}

export interface ProductivityStats {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  completionRate: number;
  productivityTrend: number;
}

export interface DailyStats {
  date: string;
  completed: number;
  pending: number;
  total: number;
  productivity: number;
}
