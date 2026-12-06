import { Check, RotateCw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/contexts/I18nContext';
import type { ParticleCard as Card } from '@/game';
import { ParticleCard } from '@/features/cards/ParticleCard';
import type { PlacementState } from './usePlacement';

interface CardPickerProps {
  title: string;
  cards: readonly Card[];
  placement: PlacementState;
  disabled?: boolean;
  hint?: string;
}

/** Cards the current player can choose from, plus rotate / place / cancel. */
export function CardPicker({ title, cards, placement, disabled = false, hint }: CardPickerProps) {
  const { tr } = useI18n();
  const { selected, target } = placement;

  return (
    <section className="tq-surface p-4" aria-label={title}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg">{title}</h2>
        {selected && !disabled && (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={placement.rotate} disabled={!!target && !placement.canRotateOnBoard}>
              <RotateCw className="mr-1 h-4 w-4" />
              {tr('Rotate', 'Завърти')}
            </Button>
            <Button size="sm" variant="ghost" onClick={placement.reset}>
              <X className="mr-1 h-4 w-4" />
              {tr('Cancel', 'Откажи')}
            </Button>
          </div>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {cards.map(card => {
          const shown = selected?.id === card.id ? selected : card;
          return (
            <ParticleCard
              key={card.id}
              card={shown}
              size="lg"
              selected={selected?.id === card.id}
              disabled={disabled}
              onClick={() => placement.select(card)}
            />
          );
        })}
        {cards.length === 0 && <p className="py-6 text-sm text-muted-foreground">{tr('No cards', 'Няма карти')}</p>}
      </div>
      <p className="mt-3 text-center text-sm text-muted-foreground" aria-live="polite">
        {disabled
          ? hint
          : !selected
            ? tr('1. Choose a card.', '1. Избери карта.')
            : !target
              ? tr('2. Click a dashed cell on your diagram.', '2. Натисни пунктирана клетка в диаграмата.')
              : tr('3. Rotate if you want, then press “Place”.', '3. Завърти, ако искаш, и натисни „Постави“.')}
      </p>
    </section>
  );
}

export function PlaceButton({ placement, onPlace }: { placement: PlacementState; onPlace: (move: { card: Card; position: { q: number; r: number } }) => void }) {
  const { tr } = useI18n();
  if (!placement.ghost) return null;
  return (
    <div className="flex justify-center gap-2">
      {placement.canRotateOnBoard && (
        <Button variant="outline" onClick={placement.rotate}>
          <RotateCw className="mr-2 h-4 w-4" />
          {tr('Rotate', 'Завърти')}
        </Button>
      )}
      <Button
        className="font-display"
        onClick={() => {
          const move = placement.confirm();
          if (move) onPlace(move);
        }}
      >
        <Check className="mr-2 h-4 w-4" />
        {tr('Place', 'Постави')}
      </Button>
    </div>
  );
}
