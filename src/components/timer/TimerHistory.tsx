import { TimerSession } from '@/types/timer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Clock, Trash2, FileText } from 'lucide-react';
import { format, parseISO } from 'date-fns';

interface TimerHistoryProps {
  sessions: TimerSession[];
  formatDuration: (seconds: number) => string;
  onDeleteSession: (sessionId: string) => void;
}

export const TimerHistory = ({ sessions, formatDuration, onDeleteSession }: TimerHistoryProps) => {
  // Get today's sessions
  const today = format(new Date(), 'yyyy-MM-dd');
  const todaySessions = sessions.filter(s => s.date === today);
  const todayTotal = todaySessions.reduce((sum, s) => sum + s.duration, 0);

  // Sort sessions by date (newest first)
  const sortedSessions = [...sessions].sort((a, b) => 
    new Date(b.endTime).getTime() - new Date(a.endTime).getTime()
  );

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            Session History
          </CardTitle>
          <div className="text-sm text-muted-foreground">
            Today: <span className="font-semibold text-primary">{formatDuration(todayTotal)}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {sortedSessions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No sessions recorded yet</p>
            <p className="text-sm">Start a timer to track your work!</p>
          </div>
        ) : (
          <ScrollArea className="h-[300px] pr-4">
            <div className="space-y-3">
              {sortedSessions.map((session) => (
                <div
                  key={session.id}
                  className="p-3 rounded-lg bg-secondary/50 border border-border/50 animate-fade-in"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-foreground">
                          {format(parseISO(session.endTime), 'MMM dd, yyyy')}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {format(parseISO(session.startTime), 'HH:mm')} - {format(parseISO(session.endTime), 'HH:mm')}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-primary">
                          {formatDuration(session.duration)}
                        </span>
                      </div>
                      {session.description && (
                        <div className="mt-2 flex items-start gap-1.5 text-sm text-muted-foreground">
                          <FileText className="w-4 h-4 mt-0.5 shrink-0" />
                          <span className="line-clamp-2">{session.description}</span>
                        </div>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDeleteSession(session.id)}
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};
