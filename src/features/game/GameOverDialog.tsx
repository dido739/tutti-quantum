import { RotateCcw, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useI18n } from '@/contexts/I18nContext';
import type { GameOptions, PlayerState, ScoreBreakdown } from '@/game';
import { cn } from '@/lib/utils';
import { GameBoard } from '@/features/board/GameBoard';
import { ScoreDisplay } from './ScoreDisplay';

interface Props {
  open: boolean;
  ranking: (PlayerState & { breakdown: ScoreBreakdown })[];
  options: GameOptions;
  onPlayAgain: () => void;
  title?: string;
}

/** Final ranking with the official tie-breakers and every final diagram. */
export function GameOverDialog({ open, ranking, options, onPlayAgain, title }: Props) {
  const { tr } = useI18n();
  const navigate = useNavigate();
  const winner = ranking[0];

  return (
    <Dialog open={open}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-center font-display text-2xl">{title ?? tr('Game over', 'Край на играта')}</DialogTitle>
          <DialogDescription className="text-center">
            {tr('Secret cards were added and incomplete vertices counted.', 'Тайните карти са добавени, а незавършените върхове са преброени.')}
          </DialogDescription>
        </DialogHeader>

        {winner && (
          <div className="tq-hero rounded-2xl p-5 text-center text-white">
            <Trophy className="mx-auto mb-2 h-12 w-12 text-[hsl(var(--tq-yellow))]" />
            <p className="text-sm opacity-80">{tr('Winner', 'Победител')}</p>
            <p className="font-display text-3xl font-bold">{winner.name}</p>
            <p className="mt-1 text-lg">{winner.breakdown.score} {tr('points', 'точки')}</p>
          </div>
        )}

        <ol className="space-y-3">
          {ranking.map((p, i) => (
            <li key={p.id} className={cn('rounded-2xl border p-3', i === 0 && 'border-primary')}>
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-2 font-display font-semibold">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-sm">{i + 1}</span>
                  {p.name}
                </span>
                <span className="font-display font-bold">{p.breakdown.score} {tr('pts', 'т.')}</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-[1fr,220px]">
                <GameBoard diagram={p.diagram} cellSize={20} final minHeight={160} />
                <ScoreDisplay breakdown={p.breakdown} options={options} />
              </div>
            </li>
          ))}
        </ol>

        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => navigate('/')}>
            {tr('Exit', 'Изход')}
          </Button>
          <Button className="flex-1 font-display" onClick={onPlayAgain}>
            <RotateCcw className="mr-2 h-4 w-4" />
            {tr('Play again', 'Нова игра')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
