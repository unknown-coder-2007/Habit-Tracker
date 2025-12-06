import { useState, useMemo } from 'react';
import { useHabits } from '@/hooks/useHabits';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { HabitList } from '@/components/dashboard/HabitList';
import { ProductivityChart } from '@/components/dashboard/ProductivityChart';
import { CompletionPieChart } from '@/components/dashboard/CompletionPieChart';
import { DateRangePicker } from '@/components/dashboard/DateRangePicker';
import { DailyBarChart } from '@/components/dashboard/DailyBarChart';
import TimerPage from '@/pages/TimerPage';
import { DateRange } from '@/types/habit';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Target, 
  CheckCircle2, 
  Clock, 
  TrendingUp,
  Sparkles,
  LayoutDashboard,
  Timer
} from 'lucide-react';
import { startOfWeek, endOfWeek } from 'date-fns';

const Index = () => {
  const [selectedDate] = useState(new Date());
  const [dateRange, setDateRange] = useState<DateRange>({
    from: startOfWeek(new Date(), { weekStartsOn: 1 }),
    to: endOfWeek(new Date(), { weekStartsOn: 1 }),
  });
  const [activeTab, setActiveTab] = useState('dashboard');

  const {
    habits,
    isLoading,
    addHabit,
    removeHabit,
    toggleHabitCompletion,
    isHabitCompleted,
    getStatsForDateRange,
    getDailyStats,
  } = useHabits();

  const stats = useMemo(() => getStatsForDateRange(dateRange), [dateRange, getStatsForDateRange]);
  const dailyStats = useMemo(() => getDailyStats(dateRange), [dateRange, getDailyStats]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse-soft text-primary font-semibold">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="gradient-primary p-2.5 rounded-xl shadow-glow">
                <Sparkles className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Habit Tracker</h1>
                <p className="text-sm text-muted-foreground">Build better habits, one day at a time</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-6 bg-secondary/50 p-1">
            <TabsTrigger 
              value="dashboard" 
              className="flex items-center gap-2 data-[state=active]:bg-card data-[state=active]:shadow-sm"
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </TabsTrigger>
            {/* <TabsTrigger 
              value="timer" 
              className="flex items-center gap-2 data-[state=active]:bg-card data-[state=active]:shadow-sm"
            >
              <Timer className="w-4 h-4" />
              Timer
            </TabsTrigger> */}
          </TabsList>

          <TabsContent value="dashboard" className="mt-0 animate-fade-in">
            {/* Date Range Picker */}
            <div className="flex justify-end mb-6">
              <DateRangePicker 
                dateRange={dateRange} 
                onDateRangeChange={setDateRange} 
              />
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatsCard
                title="Total Tasks"
                value={stats.totalTasks}
                subtitle="In selected period"
                icon={Target}
                variant="primary"
              />
              <StatsCard
                title="Completed"
                value={stats.completedTasks}
                subtitle={`${stats.completionRate.toFixed(1)}% completion rate`}
                icon={CheckCircle2}
                variant="success"
              />
              <StatsCard
                title="Pending"
                value={stats.pendingTasks}
                subtitle="Tasks remaining"
                icon={Clock}
                variant="accent"
              />
              <StatsCard
                title="Productivity"
                value={`${stats.completionRate.toFixed(0)}%`}
                trend={stats.productivityTrend}
                icon={TrendingUp}
                variant="default"
              />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {/* Habit List */}
              <div className="lg:col-span-1">
                <HabitList
                  habits={habits}
                  selectedDate={selectedDate}
                  onAddHabit={addHabit}
                  onRemoveHabit={removeHabit}
                  onToggleCompletion={toggleHabitCompletion}
                  isHabitCompleted={isHabitCompleted}
                />
              </div>

              {/* Charts */}
              <div className="lg:col-span-2 space-y-6">
                <ProductivityChart data={dailyStats} />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="relative">
                    <CompletionPieChart stats={stats} />
                  </div>
                  <DailyBarChart data={dailyStats} />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="timer" className="mt-0 animate-fade-in">
            <TimerPage />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          Track your habits. Build your future.
        </div>
      </footer>
    </div>
  );
};

export default Index;
