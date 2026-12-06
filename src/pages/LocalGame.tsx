import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartHandshake, Play, Swords } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useI18n } from '@/contexts/I18nContext';
import {
  coopDraw,
  coopPlaceCard,
  coopResult,
  initializeCoopGame,
  type CoopState,
  type GameMode,
  type GameOptions,
} from '@/game';
import { cn } from '@/lib/utils';
import { CompetitiveTable } from '@/features/game/CompetitiveTable';
import { CoopResultDialog } from '@/features/game/CoopResultDialog';
import { CoopTable } from '@/features/game/CoopTable';
import { GameHeader } from '@/features/game/GameHeader';
import { GameOptionsForm } from '@/features/game/GameOptionsForm';
import { GameOverDialog } from '@/features/game/GameOverDialog';
import { useCompetitiveGame } from '@/features/game/useCompetitiveGame';

const PLAYER_COUNTS: Record<GameMode, number[]> = { competitive: [2, 3, 4], cooperative: [1, 2, 3, 4] };

/** Hot-seat game on one device: competitive or cooperative mode. */
export default function LocalGame() {
  const navigate = useNavigate();
  const { tr } = useI18n();
  const [mode, setMode] = useState<GameMode>('competitive');
  const [names, setNames] = useState<string[]>(['', '']);
  const [options, setOptions] = useState<GameOptions>({ advanced: false, expert: false });
  const [setupOpen, setSetupOpen] = useState(true);
  const [coop, setCoop] = useState<CoopState | null>(null);
  const competitive = useCompetitiveGame();

  const expertAllowed = mode === 'cooperative' || names.length === 2;
  const playerName = (i: number) => names[i]?.trim() || tr(`Player ${i + 1}`, `Играч ${i + 1}`);

  const setCount = (count: number) =>
    setNames(Array.from({ length: count }, (_, i) => names[i] ?? ''));

  const start = () => {
    const finalOptions = { ...options, expert: options.expert && expertAllowed };
    const players = names.map((_, i) => playerName(i));
    if (mode === 'competitive') competitive.start(players.map(name => ({ name })), finalOptions);
    else setCoop(initializeCoopGame(players, finalOptions));
    setSetupOpen(false);
  };

  const restart = () => {
    competitive.reset();
    setCoop(null);
    setSetupOpen(true);
  };

  const state = competitive.state;

  return (
    <div className="min-h-screen">
      <GameHeader onRestart={state || coop ? restart : undefined}>
        {state && state.phase !== 'finished' && (
          <>
            <span className="text-muted-foreground">
              {state.phase === 'secret'
                ? tr('Secret cards', 'Тайни карти')
                : tr(`Round ${state.round}/${state.maxRounds}`, `Рунд ${state.round}/${state.maxRounds}`)}
            </span>
            <span className="truncate font-display font-semibold text-primary">{competitive.current?.name}</span>
          </>
        )}
        {coop && <span className="font-display font-semibold text-primary">{tr('Co-op', 'Кооперативна игра')}</span>}
      </GameHeader>

      {state && (
        <CompetitiveTable state={state} choices={competitive.choices} isAITurn={competitive.isAITurn} onPlay={competitive.play} />
      )}
      {coop && (
        <CoopTable
          state={coop}
          onPlace={(card, pos) => setCoop(s => (s ? coopPlaceCard(s, card, pos) : s))}
          onDraw={choice => setCoop(s => (s ? coopDraw(s, choice) : s))}
        />
      )}

      <Dialog open={setupOpen} onOpenChange={open => (open ? setSetupOpen(true) : navigate('/'))}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-center font-display text-2xl">{tr('Local game', 'Игра на едно устройство')}</DialogTitle>
            <DialogDescription className="text-center">
              {tr('Pass the device around. Choose a mode from the rulebook.', 'Подавайте си устройството. Избери режим от правилата.')}
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['competitive', Swords, tr('Competitive', 'Състезателен'), tr('Everyone builds their own diagram.', 'Всеки строи своя диаграма.')],
                ['cooperative', HeartHandshake, tr('Cooperative', 'Кооперативен'), tr('One shared diagram, no invalid vertices.', 'Обща диаграма без невалидни върхове.')],
              ] as const
            ).map(([value, Icon, label, desc]) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setMode(value);
                  if (!PLAYER_COUNTS[value].includes(names.length)) setCount(2);
                }}
                className={cn('rounded-xl border p-3 text-left transition-colors', mode === value ? 'border-primary bg-primary/10' : 'hover:bg-muted')}
                aria-pressed={mode === value}
              >
                <Icon className="mb-1 h-5 w-5 text-primary" />
                <p className="font-display font-semibold">{label}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <Label>{tr('Players', 'Играчи')}</Label>
            <div className="flex gap-2">
              {PLAYER_COUNTS[mode].map(n => (
                <Button key={n} size="sm" variant={names.length === n ? 'default' : 'outline'} onClick={() => setCount(n)}>
                  {n}
                </Button>
              ))}
            </div>
          </div>

          {names.map((name, i) => (
            <div key={i} className="space-y-1">
              <Label htmlFor={`player-${i}`}>{tr(`Player ${i + 1}`, `Играч ${i + 1}`)}</Label>
              <Input
                id={`player-${i}`}
                value={name}
                placeholder={tr(`Player ${i + 1}`, `Играч ${i + 1}`)}
                maxLength={20}
                onChange={e => setNames(prev => prev.map((n, j) => (j === i ? e.target.value : n)))}
              />
            </div>
          ))}

          <GameOptionsForm value={options} onChange={setOptions} expertAllowed={expertAllowed} />

          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => navigate('/')}>
              {tr('Cancel', 'Отказ')}
            </Button>
            <Button className="flex-1 font-display" onClick={start}>
              <Play className="mr-2 h-4 w-4" />
              {tr('Start', 'Започни')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {state && (
        <GameOverDialog open={state.phase === 'finished'} ranking={competitive.ranking} options={state.options} onPlayAgain={restart} />
      )}
      {coop && <CoopResultDialog open={coop.phase === 'finished'} state={coop} result={coop.phase === 'finished' ? coopResult(coop) : null} onPlayAgain={restart} />}
    </div>
  );
}
