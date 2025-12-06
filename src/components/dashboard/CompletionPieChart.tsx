import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProductivityStats } from '@/types/habit';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface CompletionPieChartProps {
  stats: ProductivityStats;
}

export const CompletionPieChart = ({ stats }: CompletionPieChartProps) => {
  const data = [
    { name: 'Completed', value: stats.completedTasks, color: 'hsl(152 69% 40%)' },
    { name: 'Pending', value: stats.pendingTasks, color: 'hsl(38 92% 50%)' },
  ];

  const filteredData = data.filter(d => d.value > 0);

  if (stats.totalTasks === 0) {
    return (
      <Card className="animate-slide-up">
        <CardHeader>
          <CardTitle className="text-lg">Task Completion</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <p className="font-medium">No data available</p>
              <p className="text-sm">Add habits and track them to see your progress</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="animate-slide-up">
      <CardHeader>
        <CardTitle className="text-lg">Task Completion</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={filteredData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={4}
                dataKey="value"
                strokeWidth={0}
              >
                {filteredData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    const percentage = ((data.value / stats.totalTasks) * 100).toFixed(1);
                    return (
                      <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
                        <p className="font-semibold text-foreground">{data.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {data.value} tasks ({percentage}%)
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                content={({ payload }) => (
                  <div className="flex justify-center gap-6 mt-4">
                    {payload?.map((entry, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: entry.color }}
                        />
                        <span className="text-sm text-muted-foreground">
                          {entry.value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        {/* Center stats */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center -mt-8">
            <p className="text-3xl font-bold text-foreground">
              {stats.completionRate.toFixed(0)}%
            </p>
            <p className="text-xs text-muted-foreground">Complete</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
