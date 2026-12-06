import { RotateCw } from 'lucide-react';
import { normalizeType, PARTICLES, type ParticleCard as Card } from '@/game';
import { useI18n } from '@/contexts/I18nContext';
import { cn } from '@/lib/utils';
import { CardArt } from './CardArt';

export const CARD_SIZES = { sm: 56, md: 80, lg: 104, xl: 120 } as const;
export type CardSize = keyof typeof CARD_SIZES;

interface ParticleCardProps {
  card: Card;
  onClick?: () => void;
  onRotate?: (degrees: number) => void;
  selected?: boolean;
  disabled?: boolean;
  size?: CardSize;
  showRotateButton?: boolean;
}

/** A selectable card in a hand or in the centre of the table. */
export function ParticleCard({
  card,
  onClick,
  onRotate,
  selected = false,
  disabled = false,
  size = 'lg',
  showRotateButton = false,
}: ParticleCardProps) {
  const { language, tr } = useI18n();
  const width = CARD_SIZES[size];
  const name = PARTICLES[normalizeType(card.type)].name[language];

  return (
    <div className="relative flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-pressed={selected}
        aria-label={name}
        className={cn(
          'relative rounded-xl p-1 transition-all duration-200',
          disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:-translate-y-1',
          selected && 'bg-primary/15 ring-2 ring-primary',
        )}
      >
        <CardArt card={card} width={width} language={language} className="drop-shadow-md" />
      </button>
      {showRotateButton && onRotate && !disabled && (
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            onRotate(60);
          }}
          className="inline-flex items-center gap-1 rounded-full border bg-card px-2 py-0.5 text-xs text-muted-foreground shadow-sm hover:text-foreground"
          aria-label={tr('Rotate card', 'Завърти картата')}
        >
          <RotateCw className="h-3 w-3" />
          {tr('Rotate', 'Завърти')}
        </button>
      )}
    </div>
  );
}
