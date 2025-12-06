import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: number;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'accent';
}

const variantStyles = {
  default: 'bg-card',
  primary: 'gradient-primary text-primary-foreground',
  success: 'gradient-success text-success-foreground',
  warning: 'bg-warning text-warning-foreground',
  accent: 'gradient-accent text-accent-foreground',
};

const iconBgStyles = {
  default: 'bg-secondary',
  primary: 'bg-primary-foreground/20',
  success: 'bg-success-foreground/20',
  warning: 'bg-warning-foreground/20',
  accent: 'bg-accent-foreground/20',
};

export const StatsCard = ({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  trend, 
  variant = 'default' 
}: StatsCardProps) => {
  const isDefault = variant === 'default';
  
  return (
    <Card className={cn(
      'animate-fade-in border-0',
      variantStyles[variant],
      !isDefault && 'shadow-glow'
    )}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className={cn(
              'text-sm font-medium',
              isDefault ? 'text-muted-foreground' : 'opacity-90'
            )}>
              {title}
            </p>
            <p className="text-3xl font-bold tracking-tight">
              {value}
            </p>
            {subtitle && (
              <p className={cn(
                'text-xs',
                isDefault ? 'text-muted-foreground' : 'opacity-80'
              )}>
                {subtitle}
              </p>
            )}
            {trend !== undefined && (
              <div className={cn(
                'flex items-center gap-1 text-xs font-medium',
                trend >= 0 ? 'text-success' : 'text-destructive',
                !isDefault && (trend >= 0 ? 'text-success-foreground' : 'opacity-90')
              )}>
                <span>{trend >= 0 ? '↑' : '↓'}</span>
                <span>{Math.abs(trend).toFixed(1)}% from previous period</span>
              </div>
            )}
          </div>
          <div className={cn(
            'rounded-xl p-3',
            iconBgStyles[variant]
          )}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
