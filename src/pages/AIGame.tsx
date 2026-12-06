import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Cpu, Play, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useI18n } from '@/contexts/I18nContext';
import { getAIName, type AIDifficulty, type GameOptions } from '@/game';
import { cn } from '@/lib/utils';
import { CompetitiveTable } from '@/features/game/CompetitiveTable';
import { GameHeader } from '@/features/game/GameHeader';
import { GameOptionsForm } from '@/features/game/GameOptionsForm';
import { GameOverDialog } from '@/features/game/GameOverDialog';
import { useCompetitiveGame } from '@/features/game/useCompetitiveGame';

/** Play against 1–3 computer opponents. */
export default function AIGame() {
  const navigate = useNavigate();
  const { tr } = useI18n();
  const [difficulty, setDifficulty] = useState<AIDifficulty>('medium');
  const [opponents, setOpponents] = useState(1);
  const [name, setName] = useState('');
  const [options, setOptions] = useState<GameOptions>({ advanced: false, expert: false });
  const [setupOpen, setSetupOpen] = useState(true);
  const game = useCompetitiveGame(difficulty);

  const levels: { value: AIDifficulty; icon: typeof Zap; label: string; desc: string }[] = [
    { value: 'easy', icon: Zap, label: tr('Easy', 'Лесно'), desc: tr('Plays a random legal card.', 'Играе случайна позволена карта.') },
    { value: 'medium', icon: Cpu, label: tr('Medium', 'Средно'), desc: tr('Picks one of its 3 best moves.', 'Избира един от 3-те си най-добри хода.') },
    {
      value: 'hard',
      icon: Brain,
      label: tr('Hard', 'Трудно'),
      desc: tr('Looks one card ahead (expectimax).', 'Мисли една карта напред (expectimax).'),
    },
  ];

  const start = () => {
    const bots = Array.from({ length: opponents }, (_, i) => ({
      name: opponents === 1 ? getAIName(difficulty) : `${getAIName(difficulty)} ${i + 1}`,
      isAI: true,
    }));
    game.start([{ name: name.trim() || tr('You', 'Ти') }, ...bots], { ...options, expert: options.expert && opponents === 1 });
    setSetupOpen(false);
  };

  const restart = () => {
    game.reset();
    setSetupOpen(true);
  };

  const state = game.state;

  return (
    <div className="min-h-screen">
      <GameHeader onRestart={state ? restart : undefined}>
        {state && state.phase !== 'finished' && (
          <>
            <span className="text-muted-foreground">
              {state.phase === 'secret'
                ? tr('Secret cards', 'Тайни карти')
                : tr(`Round ${state.round}/${state.maxRounds}`, `Рунд ${state.round}/${state.maxRounds}`)}
            </span>
            <span className={cn('truncate font-display font-semibold', game.isAITurn ? 'text-accent' : 'text-primary')}>
              {game.current?.name}
            </span>
          </>
        )}
      </GameHeader>

      {state && <CompetitiveTable state={state} choices={game.choices} isAITurn={game.isAITurn} onPlay={game.play} />}

      <Dialog open={setupOpen} onOpenChange={open => (open ? setSetupOpen(true) : navigate('/'))}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-center font-display text-2xl">{tr('Play against the computer', 'Игра срещу компютъра')}</DialogTitle>
            <DialogDescription className="text-center">{tr('Competitive mode', 'Състезателен режим')}</DialogDescription>
          </DialogHeader>

          <div className="space-y-1">
            <Label htmlFor="name">{tr('Your name', 'Твоето име')}</Label>
            <Input id="name" value={name} maxLength={20} placeholder={tr('You', 'Ти')} onChange={e => setName(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>{tr('Difficulty', 'Трудност')}</Label>
            <div className="grid gap-2">
              {levels.map(({ value, icon: Icon, label, desc }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setDifficulty(value)}
                  aria-pressed={difficulty === value}
                  className={cn('flex items-center gap-3 rounded-xl border p-3 text-left', difficulty === value ? 'border-primary bg-primary/10' : 'hover:bg-muted')}
                >
                  <Icon className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-display font-semibold">{label}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Label>{tr('Opponents', 'Противници')}</Label>
            <div className="flex gap-2">
              {[1, 2, 3].map(n => (
                <Button key={n} size="sm" variant={opponents === n ? 'default' : 'outline'} onClick={() => setOpponents(n)}>
                  {n}
                </Button>
              ))}
            </div>
          </div>

          <GameOptionsForm value={options} onChange={setOptions} expertAllowed={opponents === 1} />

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

      {state && <GameOverDialog open={state.phase === 'finished'} ranking={game.ranking} options={state.options} onPlayAgain={restart} />}
    </div>
  );
}
