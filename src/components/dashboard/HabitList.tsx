import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Habit } from '@/types/habit';
import { Plus, Trash2, Check, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface HabitListProps {
  habits: Habit[];
  selectedDate: Date;
  onAddHabit: (name: string, description?: string) => void;
  onRemoveHabit: (id: string) => void;
  onToggleCompletion: (habitId: string, date: Date) => void;
  isHabitCompleted: (habitId: string, date: Date) => boolean;
}

export const HabitList = ({
  habits,
  selectedDate,
  onAddHabit,
  onRemoveHabit,
  onToggleCompletion,
  isHabitCompleted,
}: HabitListProps) => {
  const [newHabitName, setNewHabitName] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleAddHabit = () => {
    if (newHabitName.trim()) {
      onAddHabit(newHabitName.trim());
      setNewHabitName('');
      setIsAdding(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddHabit();
    }
  };

  return (
    <Card className="animate-slide-up">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle>Today's Habits</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {format(selectedDate, 'EEEE, MMMM d, yyyy')}
          </p>
        </div>
        <Button
          variant="default"
          size="sm"
          onClick={() => setIsAdding(true)}
          className="gap-1"
        >
          <Plus className="h-4 w-4" />
          Add Habit
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {isAdding && (
          <div className="flex gap-2 animate-scale-in">
            <Input
              placeholder="Enter habit name..."
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              onKeyPress={handleKeyPress}
              autoFocus
              className="flex-1"
            />
            <Button onClick={handleAddHabit} size="sm">
              Add
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsAdding(false);
                setNewHabitName('');
              }}
            >
              Cancel
            </Button>
          </div>
        )}

        {habits.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Circle className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p className="font-medium">No habits yet</p>
            <p className="text-sm">Click "Add Habit" to create your first habit</p>
          </div>
        ) : (
          <div className="space-y-2">
            {habits.map((habit) => {
              const completed = isHabitCompleted(habit.id, selectedDate);
              return (
                <div
                  key={habit.id}
                  className={cn(
                    'group flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 cursor-pointer',
                    completed
                      ? 'bg-success/10 border-success/30'
                      : 'bg-card border-border hover:border-primary/30 hover:bg-secondary/50'
                  )}
                  onClick={() => onToggleCompletion(habit.id, selectedDate)}
                >
                  <div
                    className={cn(
                      'flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all duration-200',
                      completed
                        ? 'bg-success border-success'
                        : 'border-muted-foreground/30 group-hover:border-primary'
                    )}
                  >
                    {completed && <Check className="h-4 w-4 text-success-foreground" />}
                  </div>
                  
                  <div className="flex-1">
                    <p className={cn(
                      'font-medium transition-all duration-200',
                      completed && 'line-through text-muted-foreground'
                    )}>
                      {habit.name}
                    </p>
                  </div>

                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: habit.color }}
                  />

                  <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveHabit(habit.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
