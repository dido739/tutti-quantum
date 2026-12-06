import { PartyPopper, RotateCcw, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useI18n } from '@/contexts/I18nContext';
import type { CoopResult, CoopState } from '@/game';
import { COOP_RATINGS } from '@/game';
import { GameBoard } from '@/features/board/GameBoard';
import { ScoreDisplay } from './ScoreDisplay';

interface Props {
  open: boolean;
  state: CoopState;
  result: CoopResult | null;
  onPlayAgain: () => void;
}

export function CoopResultDialog({ open, state, result, onPlayAgain }: Props) {
  const { tr, language } = useI18n();
  const navigate = useNavigate();
  if (!result) return null;

  return (
    <Dialog open={open}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-center font-display text-2xl">
            {result.won ? tr('The team won!', 'Отборът спечели!') : tr('The team lost', 'Отборът загуби')}
          </DialogTitle>
          <DialogDescription className="text-center">
            {result.won
              ? tr('Your diagram is entirely valid.', 'Диаграмата ви е изцяло валидна.')
              : tr('The diagram has invalid vertices (marked in red).', 'Диаграмата има невалидни върхове (в червено).')}
          </DialogDescription>
        </DialogHeader>

        <div className="tq-hero rounded-2xl p-5 text-center text-white">
          {result.won ? <PartyPopper className="mx-auto mb-2 h-10 w-10" /> : <XCircle className="mx-auto mb-2 h-10 w-10" />}
          <p className="font-display text-4xl font-bold">{result.breakdown.score}</p>
          {result.won && <p className="mt-2">{result.rating[language]}</p>}
        </div>

        <GameBoard diagram={state.diagram} cellSize={24} final minHeight={200} />
        <ScoreDisplay breakdown={result.breakdown} options={state.options} />

        <table className="w-full text-left text-xs">
          <thead>
            <tr className="text-muted-foreground">
              <th className="py-1">{tr('Score', 'Точки')}</th>
              <th>{tr('Result', 'Резултат')}</th>
            </tr>
          </thead>
          <tbody>
            {COOP_RATINGS.map((r, i) => {
              const upper = i === 0 ? null : COOP_RATINGS[i - 1].min - 1;
              const range = i === 0 ? `≥ ${r.min}` : Number.isFinite(r.min) ? `${r.min}–${upper}` : `< ${COOP_RATINGS[i - 1].min}`;
              const active = result.won && result.rating === r;
              return (
                <tr key={range} className={active ? 'font-semibold text-primary' : ''}>
                  <td className="py-1 pr-3">{range}</td>
                  <td>{r[language]}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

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
