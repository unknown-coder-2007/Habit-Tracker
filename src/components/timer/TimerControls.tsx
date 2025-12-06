import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { TimerState } from '@/types/timer';
import { Play, Pause, Square } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

interface TimerControlsProps {
  timerState: TimerState;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onKill: (description: string) => void;
}

export const TimerControls = ({
  timerState,
  onStart,
  onPause,
  onResume,
  onKill,
}: TimerControlsProps) => {
  const [showKillDialog, setShowKillDialog] = useState(false);
  const [description, setDescription] = useState('');
  const { isRunning, isPaused } = timerState;

  const handleKillClick = () => {
    setShowKillDialog(true);
  };

  const handleConfirmKill = () => {
    onKill(description || 'No description provided');
    setDescription('');
    setShowKillDialog(false);
  };

  const handleCancelKill = () => {
    setDescription('');
    setShowKillDialog(false);
  };

  return (
    <>
      <div className="flex items-center justify-center gap-4">
        {!isRunning ? (
          <Button
            size="lg"
            onClick={onStart}
            className="gradient-primary text-primary-foreground px-8 py-6 text-lg shadow-glow"
          >
            <Play className="w-6 h-6 mr-2" />
            Start Timer
          </Button>
        ) : (
          <>
            {isPaused ? (
              <Button
                size="lg"
                onClick={onResume}
                className="gradient-primary text-primary-foreground px-6 py-6"
              >
                <Play className="w-5 h-5 mr-2" />
                Resume
              </Button>
            ) : (
              <Button
                size="lg"
                variant="secondary"
                onClick={onPause}
                className="px-6 py-6"
              >
                <Pause className="w-5 h-5 mr-2" />
                Pause
              </Button>
            )}
            <Button
              size="lg"
              variant="destructive"
              onClick={() => onKill("Session ended")}
              className="px-6 py-6"
            >
              <Square className="w-5 h-5 mr-2" />
              Stop & Save
            </Button>
          </>
        )}
      </div>

      <Dialog open={showKillDialog} onOpenChange={setShowKillDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Save Timer Session</DialogTitle>
            <DialogDescription>
              What did you work on during this session?
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="E.g., Studied Chapter 5, Completed math exercises..."
            className="min-h-[100px]"
            autoFocus
          />
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={handleCancelKill}>
              Cancel
            </Button>
            <Button onClick={handleConfirmKill} className="gradient-primary text-primary-foreground">
              Save Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
