import { TimerProductivityStats } from '@/types/timer';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { Clock, Timer, Activity, TrendingUp } from 'lucide-react';

interface TimerStatsCardsProps {
  stats: TimerProductivityStats;
  formatDuration: (seconds: number) => string;
}

export const TimerStatsCards = ({ stats, formatDuration }: TimerStatsCardsProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCard
        title="Total Time"
        value={formatDuration(stats.totalTime)}
        subtitle="In selected period"
        icon={Clock}
        variant="primary"
      />
      <StatsCard
        title="Sessions"
        value={stats.sessionCount}
        subtitle="Work sessions"
        icon={Timer}
        variant="success"
      />
      <StatsCard
        title="Avg. Session"
        value={formatDuration(Math.round(stats.averageTime))}
        subtitle="Per session"
        icon={Activity}
        variant="accent"
      />
      <StatsCard
        title="Trend"
        value={`${stats.trend >= 0 ? '+' : ''}${stats.trend.toFixed(1)}%`}
        trend={stats.trend}
        icon={TrendingUp}
        variant="default"
      />
    </div>
  );
};
