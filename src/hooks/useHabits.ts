import { useState, useEffect, useCallback } from 'react';
import { Habit, HabitLog, DateRange, ProductivityStats, DailyStats } from '@/types/habit';
import { format, eachDayOfInterval, startOfDay, endOfDay, parseISO, differenceInDays, subDays } from 'date-fns';

const HABITS_KEY = 'habit-tracker-habits';
const LOGS_KEY = 'habit-tracker-logs';

const HABIT_COLORS = [
  'hsl(174 72% 40%)',
  'hsl(38 92% 50%)',
  'hsl(152 69% 40%)',
  'hsl(262 83% 58%)',
  'hsl(330 81% 60%)',
  'hsl(200 98% 48%)',
];

export const useHabits = () => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load data from localStorage
  useEffect(() => {
    const storedHabits = localStorage.getItem(HABITS_KEY);
    const storedLogs = localStorage.getItem(LOGS_KEY);
    
    if (storedHabits) {
      setHabits(JSON.parse(storedHabits));
    }
    if (storedLogs) {
      setLogs(JSON.parse(storedLogs));
    }
    setIsLoading(false);
  }, []);

  // Save habits to localStorage
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
    }
  }, [habits, isLoading]);

  // Save logs to localStorage
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
    }
  }, [logs, isLoading]);

  const addHabit = useCallback((name: string, description?: string) => {
    const newHabit: Habit = {
      id: crypto.randomUUID(),
      name,
      description,
      color: HABIT_COLORS[habits.length % HABIT_COLORS.length],
      createdAt: new Date().toISOString(),
    };
    setHabits(prev => [...prev, newHabit]);
    return newHabit;
  }, [habits.length]);

  const removeHabit = useCallback((id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
    setLogs(prev => prev.filter(l => l.habitId !== id));
  }, []);

  const updateHabit = useCallback((id: string, updates: Partial<Habit>) => {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, ...updates } : h));
  }, []);

  const toggleHabitCompletion = useCallback((habitId: string, date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const existingLog = logs.find(l => l.habitId === habitId && l.date === dateStr);

    if (existingLog) {
      if (existingLog.completed) {
        // Mark as incomplete
        setLogs(prev => prev.map(l => 
          l.id === existingLog.id 
            ? { ...l, completed: false, completedAt: undefined }
            : l
        ));
      } else {
        // Mark as complete
        setLogs(prev => prev.map(l => 
          l.id === existingLog.id 
            ? { ...l, completed: true, completedAt: new Date().toISOString() }
            : l
        ));
      }
    } else {
      // Create new log
      const newLog: HabitLog = {
        id: crypto.randomUUID(),
        habitId,
        date: dateStr,
        completed: true,
        completedAt: new Date().toISOString(),
      };
      setLogs(prev => [...prev, newLog]);
    }
  }, [logs]);

  const isHabitCompleted = useCallback((habitId: string, date: Date): boolean => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const log = logs.find(l => l.habitId === habitId && l.date === dateStr);
    return log?.completed ?? false;
  }, [logs]);

  const getStatsForDateRange = useCallback((range: DateRange): ProductivityStats => {
    const days = eachDayOfInterval({ start: range.from, end: range.to });
    const habitsCreatedBefore = habits.filter(h => 
      parseISO(h.createdAt) <= endOfDay(range.to)
    );

    let totalTasks = 0;
    let completedTasks = 0;

    days.forEach(day => {
      const dayStr = format(day, 'yyyy-MM-dd');
      habitsCreatedBefore.forEach(habit => {
        if (parseISO(habit.createdAt) <= endOfDay(day)) {
          totalTasks++;
          const log = logs.find(l => l.habitId === habit.id && l.date === dayStr);
          if (log?.completed) {
            completedTasks++;
          }
        }
      });
    });

    const pendingTasks = totalTasks - completedTasks;
    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    // Calculate trend (compare with previous period)
    const periodLength = differenceInDays(range.to, range.from) + 1;
    const previousRangeStart = subDays(range.from, periodLength);
    const previousRangeEnd = subDays(range.from, 1);

    const previousDays = eachDayOfInterval({ start: previousRangeStart, end: previousRangeEnd });
    let previousTotal = 0;
    let previousCompleted = 0;

    previousDays.forEach(day => {
      const dayStr = format(day, 'yyyy-MM-dd');
      habitsCreatedBefore.forEach(habit => {
        if (parseISO(habit.createdAt) <= endOfDay(day)) {
          previousTotal++;
          const log = logs.find(l => l.habitId === habit.id && l.date === dayStr);
          if (log?.completed) {
            previousCompleted++;
          }
        }
      });
    });

    const previousRate = previousTotal > 0 ? (previousCompleted / previousTotal) * 100 : 0;
    const productivityTrend = completionRate - previousRate;

    return {
      totalTasks,
      completedTasks,
      pendingTasks,
      completionRate,
      productivityTrend,
    };
  }, [habits, logs]);

  const getDailyStats = useCallback((range: DateRange): DailyStats[] => {
    const days = eachDayOfInterval({ start: range.from, end: range.to });
    
    return days.map(day => {
      const dayStr = format(day, 'yyyy-MM-dd');
      const activeHabits = habits.filter(h => parseISO(h.createdAt) <= endOfDay(day));
      const total = activeHabits.length;
      
      let completed = 0;
      activeHabits.forEach(habit => {
        const log = logs.find(l => l.habitId === habit.id && l.date === dayStr);
        if (log?.completed) completed++;
      });

      return {
        date: dayStr,
        completed,
        pending: total - completed,
        total,
        productivity: total > 0 ? (completed / total) * 100 : 0,
      };
    });
  }, [habits, logs]);

  return {
    habits,
    logs,
    isLoading,
    addHabit,
    removeHabit,
    updateHabit,
    toggleHabitCompletion,
    isHabitCompleted,
    getStatsForDateRange,
    getDailyStats,
  };
};
