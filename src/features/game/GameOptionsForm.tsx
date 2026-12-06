import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useI18n } from '@/contexts/I18nContext';
import type { GameOptions } from '@/game';

interface Props {
  value: GameOptions;
  onChange: (value: GameOptions) => void;
  /** Expert scoring needs many cards: only for 2 players or co-op (rulebook). */
  expertAllowed?: boolean;
}

/** Toggles for the optional rule variants from the rulebook. */
export function GameOptionsForm({ value, onChange, expertAllowed = true }: Props) {
  const { tr } = useI18n();
  return (
    <div className="space-y-3 rounded-xl border p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Label htmlFor="opt-advanced">{tr('Advanced scoring', 'Разширено точкуване')}</Label>
          <p className="text-xs text-muted-foreground">{tr('+2 for every valid closed loop of 6 cards.', '+2 за всеки валиден затворен цикъл от 6 карти.')}</p>
        </div>
        <Switch id="opt-advanced" checked={value.advanced} onCheckedChange={advanced => onChange({ ...value, advanced })} />
      </div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <Label htmlFor="opt-expert">{tr('Expert scoring', 'Експертно точкуване')}</Label>
          <p className="text-xs text-muted-foreground">
            {expertAllowed
              ? tr('Bonus for 4 real physics processes (sub-diagrams).', 'Бонус за 4 истински физични процеса (поддиаграми).')
              : tr('Only with 2 players or in co-op mode.', 'Само при 2 играчи или в кооперативен режим.')}
          </p>
        </div>
        <Switch
          id="opt-expert"
          checked={value.expert && expertAllowed}
          disabled={!expertAllowed}
          onCheckedChange={expert => onChange({ ...value, expert })}
        />
      </div>
    </div>
  );
}
