import { TimerState } from '@/types/timer';
import { cn } from '@/lib/utils';

interface TimerDisplayProps {
  timerState: TimerState;
  formatDuration: (seconds: number) => string;
}

export const TimerDisplay = ({ timerState, formatDuration }: TimerDisplayProps) => {
  const { isRunning, isPaused, elapsed } = timerState;

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <div 
        className={cn(
          "relative w-64 h-64 rounded-full flex items-center justify-center",
          "border-4 transition-all duration-300",
          isRunning && !isPaused 
            ? "border-primary shadow-glow animate-pulse-soft" 
            : isPaused 
              ? "border-accent" 
              : "border-border"
        )}
      >
        {/* Animated ring */}
        {isRunning && !isPaused && (
          <div className="absolute inset-0 rounded-full border-4 border-primary/30 animate-ping" />
        )}
        
        {/* Timer display */}
        <div className="text-center">
          <span className="text-5xl font-bold text-foreground tracking-wider font-mono">
            {formatDuration(elapsed)}
          </span>
          <p className="mt-2 text-sm text-muted-foreground">
            {!isRunning && "Ready to start"}
            {isRunning && !isPaused && "Running..."}
            {isRunning && isPaused && "Paused"}
          </p>
        </div>
      </div>
    </div>
  );
};
