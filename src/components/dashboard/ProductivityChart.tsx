import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DailyStats } from '@/types/habit';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { format, parseISO } from 'date-fns';

interface ProductivityChartProps {
  data: DailyStats[];
  title?: string;
}

export const ProductivityChart = ({ data, title = 'Productivity Trend' }: ProductivityChartProps) => {
  const chartData = data.map((d) => ({
    ...d,
    displayDate: format(parseISO(d.date), 'MMM d'),
    productivity: Math.round(d.productivity),
  }));

  return (
    <Card className="animate-slide-up">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="productivityGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(174 72% 40%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(174 72% 40%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke="hsl(210 20% 90%)" 
                vertical={false}
              />
              <XAxis 
                dataKey="displayDate" 
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'hsl(210 15% 50%)', fontSize: 12 }}
                dy={10}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'hsl(210 15% 50%)', fontSize: 12 }}
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
                dx={-10}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as DailyStats & { displayDate: string };
                    return (
                      <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
                        <p className="font-semibold text-foreground">{label}</p>
                        <p className="text-sm text-muted-foreground">
                          Productivity: <span className="font-medium text-primary">{data.productivity}%</span>
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Completed: <span className="font-medium text-success">{data.completed}</span> / {data.total}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="productivity"
                stroke="hsl(174 72% 40%)"
                strokeWidth={3}
                fill="url(#productivityGradient)"
                dot={{ fill: 'hsl(174 72% 40%)', strokeWidth: 0, r: 4 }}
                activeDot={{ r: 6, fill: 'hsl(174 72% 40%)', stroke: 'white', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
