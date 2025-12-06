import { DailyTimerStats } from '@/types/timer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { BarChart3 } from 'lucide-react';

interface TimerChartProps {
  data: DailyTimerStats[];
}

const chartConfig = {
  hours: {
    label: 'Hours',
    color: 'hsl(var(--primary))',
  },
};

export const TimerChart = ({ data }: TimerChartProps) => {
  // Convert seconds to hours for display
  const chartData = data.map(d => ({
    ...d,
    hours: parseFloat((d.totalSeconds / 3600).toFixed(2)),
    displayTime: d.formattedTime,
  }));

  const maxHours = Math.max(...chartData.map(d => d.hours), 1);

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          Time Worked Per Day
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                className="text-xs fill-muted-foreground"
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                className="text-xs fill-muted-foreground"
                domain={[0, Math.ceil(maxHours)]}
                tickFormatter={(value) => `${value}h`}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value, name, item) => (
                      <div className="flex flex-col gap-1">
                        <span className="font-semibold">{item.payload.displayTime}</span>
                        <span className="text-xs text-muted-foreground">
                          {item.payload.sessionCount} session{item.payload.sessionCount !== 1 ? 's' : ''}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <Bar
                dataKey="hours"
                fill="hsl(var(--primary))"
                radius={[4, 4, 0, 0]}
                className="fill-primary"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};
