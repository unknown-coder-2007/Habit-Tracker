import { useState, useMemo } from 'react';
import { useTimer } from '@/hooks/useTimer';
import { TimerDisplay } from '@/components/timer/TimerDisplay';
import { TimerControls } from '@/components/timer/TimerControls';
import { TimerHistory } from '@/components/timer/TimerHistory';
import { TimerChart } from '@/components/timer/TimerChart';
import { TimerStatsCards } from '@/components/timer/TimerStatsCards';
import { TimerProductivityChart } from '@/components/timer/TimerProductivityChart';
import { DateRangePicker } from '@/components/dashboard/DateRangePicker';
import { DateRange } from '@/types/habit';
import { startOfWeek, endOfWeek } from 'date-fns';

const TimerPage = () => {
  const [dateRange, setDateRange] = useState<DateRange>({
    from: startOfWeek(new Date(), { weekStartsOn: 1 }),
    to: endOfWeek(new Date(), { weekStartsOn: 1 }),
  });

  const {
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
    formatDuration,
  } = useTimer();

  const dailyStats = useMemo(() => getDailyStats(dateRange), [dateRange, getDailyStats]);
  const stats = useMemo(() => getStatsForDateRange(dateRange), [dateRange, getStatsForDateRange]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse-soft text-primary font-semibold">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Date Range Picker */}
      <div className="flex justify-end">
        <DateRangePicker
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
        />
      </div>

      {/* Timer Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-xl border border-border p-6 animate-fade-in">
          <TimerDisplay timerState={timerState} formatDuration={formatDuration} />
          <TimerControls
            timerState={timerState}
            onStart={startTimer}
            onPause={pauseTimer}
            onResume={resumeTimer}
            onKill={() => killTimer("Session")}
          />
        </div>
        <TimerHistory
          sessions={sessions}
          formatDuration={formatDuration}
          onDeleteSession={deleteSession}
        />
      </div>

      {/* Stats Cards */}
      <TimerStatsCards stats={stats} formatDuration={formatDuration} />

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TimerProductivityChart data={dailyStats} />
        <TimerChart data={dailyStats} />
      </div>
    </div>
  );
};

export default TimerPage;
