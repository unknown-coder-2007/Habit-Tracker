import { useState, useEffect, useCallback, useRef } from 'react';
import { TimerSession, TimerState, DailyTimerStats, TimerProductivityStats } from '@/types/timer';
import { DateRange } from '@/types/habit';
import { format, parseISO, eachDayOfInterval, isWithinInterval, startOfDay, endOfDay } from 'date-fns';

const TIMER_STATE_KEY = 'habit-tracker-timer-state';
const TIMER_SESSIONS_KEY = 'habit-tracker-timer-sessions';

const generateId = () => Math.random().toString(36).substring(2, 9);

const formatDuration = (seconds: number): string => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const useTimer = () => {
  const [timerState, setTimerState] = useState<TimerState>({
    isRunning: false,
    isPaused: false,
    startTime: null,
    pausedTime: 0,
    elapsed: 0,
  });
  const [sessions, setSessions] = useState<TimerSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Load state from localStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem(TIMER_STATE_KEY);
    const savedSessions = localStorage.getItem(TIMER_SESSIONS_KEY);

    if (savedSessions) {
      setSessions(JSON.parse(savedSessions));
    }

    if (savedState) {
      const parsed: TimerState = JSON.parse(savedState);

      // If timer was running, calculate elapsed time since last save
      if (parsed.isRunning && !parsed.isPaused && parsed.startTime) {
        const now = Date.now();
        const additionalElapsed = Math.floor((now - parsed.startTime) / 1000);
        parsed.elapsed = additionalElapsed - Math.floor(parsed.pausedTime / 1000);
        parsed.startTime = now; // Reset start time to now
        parsed.pausedTime = 0;
      }

      setTimerState(parsed);
    }

    setIsLoading(false);
  }, []);

  // Save state to localStorage whenever it changes
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(TIMER_STATE_KEY, JSON.stringify(timerState));
    }
  }, [timerState, isLoading]);

  // Save sessions to localStorage
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(TIMER_SESSIONS_KEY, JSON.stringify(sessions));
    }
  }, [sessions, isLoading]);

  // Timer interval
  useEffect(() => {
    if (timerState.isRunning && !timerState.isPaused) {
      intervalRef.current = setInterval(() => {
        setTimerState(prev => ({
          ...prev,
          elapsed: prev.elapsed + 1,
        }));
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timerState.isRunning, timerState.isPaused]);

  const startTimer = useCallback(() => {
    setTimerState({
      isRunning: true,
      isPaused: false,
      startTime: Date.now(),
      pausedTime: 0,
      elapsed: 0,
    });
  }, []);

  // const pauseTimer = useCallback(() => {
  //   setTimerState(prev => ({
  //     ...prev,
  //     isPaused: true,
  //   }));
  // }, []);

  const pauseTimer = useCallback(() => {
  setTimerState(prev => {
    if (!prev.startTime) return prev;

    const elapsedNow = prev.elapsed + Math.floor((Date.now() - prev.startTime) / 1000);

    return {
      ...prev,
      isPaused: true,
      isRunning: false,
      pausedTime: Date.now(),
      elapsed: elapsedNow,
      startTime: null
    };
  });
}, []);


  // const resumeTimer = useCallback(() => {
  //   setTimerState(prev => ({
  //     ...prev,
  //     isPaused: false,
  //   }));
  // }, []);

  const resumeTimer = useCallback(() => {
  setTimerState(prev => ({
    ...prev,
    isPaused: false,
    isRunning: true,
    startTime: Date.now(),
  }));
}, []);


  // const killTimer = useCallback((description: string) => {
  //   if (timerState.elapsed > 0) {
  //     const now = new Date();
  //     const newSession: TimerSession = {
  //       id: generateId(),
  //       startTime: timerState.startTime ? new Date(timerState.startTime).toISOString() : now.toISOString(),
  //       endTime: now.toISOString(),
  //       duration: timerState.elapsed,
  //       description,
  //       date: format(now, 'yyyy-MM-dd'),
  //     };

  //     setSessions(prev => [...prev, newSession]);
  //   }

  //   setTimerState({
  //     isRunning: false,
  //     isPaused: false,
  //     startTime: null,
  //     pausedTime: 0,
  //     elapsed: 0,
  //   });
  // }, [timerState.elapsed, timerState.startTime]);

  const killTimer = useCallback((description = "") => {
  setTimerState(prev => {
    const now = Date.now();

    const finalElapsed =
      prev.elapsed +
      (prev.startTime ? Math.floor((now - prev.startTime) / 1000) : 0);

    if (finalElapsed > 0) {
      const newSession: TimerSession = {
        id: generateId(),
        startTime: prev.startTime
          ? new Date(prev.startTime).toISOString()
          : new Date(now - finalElapsed * 1000).toISOString(),
        endTime: new Date(now).toISOString(),
        duration: finalElapsed,
        description: description || "Timer session",
        date: format(now, "yyyy-MM-dd"),
      };

      setSessions(old => [...old, newSession]);
    }

    return {
      isRunning: false,
      isPaused: false,
      startTime: null,
      pausedTime: 0,
      elapsed: 0,
    };
  });
}, []);


  const deleteSession = useCallback((sessionId: string) => {
    setSessions(prev => prev.filter(s => s.id !== sessionId));
  }, []);

  const getDailyStats = useCallback((dateRange: DateRange): DailyTimerStats[] => {
    const days = eachDayOfInterval({ start: dateRange.from, end: dateRange.to });

    return days.map(day => {
      const dateStr = format(day, 'yyyy-MM-dd');
      const daySessions = sessions.filter(s => s.date === dateStr);
      const totalSeconds = daySessions.reduce((sum, s) => sum + s.duration, 0);

      return {
        date: format(day, 'MMM dd'),
        totalSeconds,
        sessionCount: daySessions.length,
        formattedTime: formatDuration(totalSeconds),
      };
    });
  }, [sessions]);

  const getStatsForDateRange = useCallback((dateRange: DateRange): TimerProductivityStats => {
    const rangeSessions = sessions.filter(s => {
      const sessionDate = parseISO(s.date);
      return isWithinInterval(sessionDate, {
        start: startOfDay(dateRange.from),
        end: endOfDay(dateRange.to)
      });
    });

    const totalTime = rangeSessions.reduce((sum, s) => sum + s.duration, 0);
    const sessionCount = rangeSessions.length;
    const averageTime = sessionCount > 0 ? totalTime / sessionCount : 0;

    // Calculate trend (compare to previous period of same length)
    const periodLength = Math.ceil((dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24));
    const previousFrom = new Date(dateRange.from);
    previousFrom.setDate(previousFrom.getDate() - periodLength);
    const previousTo = new Date(dateRange.from);
    previousTo.setDate(previousTo.getDate() - 1);

    const previousSessions = sessions.filter(s => {
      const sessionDate = parseISO(s.date);
      return isWithinInterval(sessionDate, {
        start: startOfDay(previousFrom),
        end: endOfDay(previousTo)
      });
    });

    const previousTotal = previousSessions.reduce((sum, s) => sum + s.duration, 0);
    const trend = previousTotal > 0
      ? ((totalTime - previousTotal) / previousTotal) * 100
      : totalTime > 0 ? 100 : 0;

    return {
      totalTime,
      averageTime,
      sessionCount,
      trend,
    };
  }, [sessions]);

  const getSessionsForDate = useCallback((date: Date): TimerSession[] => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return sessions.filter(s => s.date === dateStr);
  }, [sessions]);

  return {
    timerState,
    sessions,
    isLoading,
    startTimer,
    pauseTimer,
    resumeTimer,
    killTimer,
    deleteSession,
    getDailyStats,
    getStatsForDateRange,
    getSessionsForDate,
    formatDuration,
  };
};
