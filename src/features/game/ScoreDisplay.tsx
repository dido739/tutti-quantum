import { AlertTriangle, Repeat, Star, Target, Trophy } from 'lucide-react';
import type { GameOptions, ScoreBreakdown } from '@/game';
import { useI18n } from '@/contexts/I18nContext';
import { cn } from '@/lib/utils';
import { MISSION_TEXT } from './missions';

interface ScoreDisplayProps {
  breakdown: ScoreBreakdown;
  options?: Partial<GameOptions>;
  variant?: 'compact' | 'full';
  className?: string;
}

export function ScoreDisplay({ breakdown, options = {}, variant = 'full', className }: ScoreDisplayProps) {
  const { tr, language } = useI18n();

  if (variant === 'compact') {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <Trophy className="h-4 w-4 text-primary" />
        <span className="font-display text-lg font-bold">{breakdown.score}</span>
      </div>
    );
  }

  const tiles = [
    { icon: Trophy, label: tr('Score', 'Точки'), value: breakdown.score, tone: 'text-primary bg-primary/10' },
    { icon: Target, label: tr('Valid vertices', 'Валидни върхове'), value: breakdown.validVertices, tone: 'text-success bg-success/10' },
    { icon: AlertTriangle, label: tr('Invalid vertices', 'Невалидни върхове'), value: breakdown.invalidVertices, tone: 'text-destructive bg-destructive/10' },
  ];
  if (options.advanced) {
    tiles.push({ icon: Repeat, label: tr('Loops (+2)', 'Цикли (+2)'), value: breakdown.loops, tone: 'text-particle-photon bg-particle-photon/10' });
  }

  return (
    <div className={cn('space-y-2', className)}>
      <div className="grid grid-cols-2 gap-2">
        {tiles.map(({ icon: Icon, label, value, tone }) => (
          <div key={label} className={cn('flex items-center gap-2 rounded-xl p-2.5', tone)}>
            <Icon className="h-5 w-5 shrink-0" />
            <div className="min-w-0">
              <p className="truncate text-[11px] text-muted-foreground">{label}</p>
              <p className="font-display text-xl font-bold leading-none">{value}</p>
            </div>
          </div>
        ))}
      </div>
      {options.expert && breakdown.missions.length > 0 && (
        <ul className="space-y-1">
          {breakdown.missions.map(m => (
            <li key={m.id} className="flex items-center gap-2 rounded-lg bg-particle-higgs/15 px-2 py-1 text-xs">
              <Star className="h-3.5 w-3.5 text-amber-500" />
              <span className="flex-1">{MISSION_TEXT[m.id][language]}</span>
              <span className="font-bold">+{m.points}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
