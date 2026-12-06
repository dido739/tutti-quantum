import { useEffect, useState } from 'react';
import { Bot, Crown, Eye, Loader2, User } from 'lucide-react';
import { calculateScore, type GameState, type GridPosition, type ParticleCard } from '@/game';
import { useI18n } from '@/contexts/I18nContext';
import { cn } from '@/lib/utils';
import { GameBoard } from '@/features/board/GameBoard';
import { CardArt } from '@/features/cards/CardArt';
import { CardPicker, PlaceButton } from './TurnControls';
import { ScoreDisplay } from './ScoreDisplay';
import { usePlacement } from './usePlacement';

interface Props {
  state: GameState;
  choices: ParticleCard[];
  isAITurn: boolean;
  onPlay: (card: ParticleCard, position: GridPosition) => void;
}

/** Board + centre cards + scoreboard for the competitive mode. */
export function CompetitiveTable({ state, choices, isAITurn, onPlay }: Props) {
  const { tr, language } = useI18n();
  const current = state.players[state.currentPlayerIndex];
  const [viewIndex, setViewIndex] = useState(state.currentPlayerIndex);

  // Follow the active human player; keep watching the AI's board while it plays.
  useEffect(() => setViewIndex(state.currentPlayerIndex), [state.currentPlayerIndex]);

  const viewed = state.players[viewIndex];
  const isMyBoard = viewIndex === state.currentPlayerIndex && !isAITurn;
  const placement = usePlacement(current.diagram);

  useEffect(() => placement.reset(), [state.currentPlayerIndex, state.round, state.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickerTitle =
    state.phase === 'secret'
      ? tr(`${current.name}: add your secret card`, `${current.name}: добави тайната си карта`)
      : tr('Cards in the centre', 'Карти в центъра');

  return (
    <div className="container mx-auto grid gap-6 px-4 py-6 lg:grid-cols-[1fr,320px]">
      <div className="space-y-4">
        <CardPicker
          title={pickerTitle}
          cards={choices}
          placement={placement}
          disabled={isAITurn}
          hint={tr(`${current.name} is thinking…`, `${current.name} мисли…`)}
        />

        <section className="tq-surface space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg">
              {tr(`Diagram: ${viewed.name}`, `Диаграма: ${viewed.name}`)}
              {!isMyBoard && <Eye className="ml-2 inline h-4 w-4 text-muted-foreground" />}
            </h2>
            {isAITurn && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
          </div>
          <GameBoard
            diagram={viewed.diagram}
            legalCells={isMyBoard ? placement.legalCells : []}
            onCellClick={placement.chooseCell}
            ghost={isMyBoard ? placement.ghost : null}
            minHeight={320}
          />
          {isMyBoard && <PlaceButton placement={placement} onPlace={m => onPlay(m.card, m.position)} />}
        </section>
      </div>

      <aside className="space-y-3">
        {state.players.map((player, index) => {
          const breakdown = calculateScore(player.diagram, state.options);
          const active = index === state.currentPlayerIndex;
          const first = index === state.firstPlayerIndex;
          return (
            <button
              key={player.id}
              type="button"
              onClick={() => setViewIndex(index)}
              className={cn(
                'tq-surface block w-full p-3 text-left transition-shadow',
                active && 'ring-2 ring-primary',
                viewIndex === index && !active && 'ring-1 ring-border',
              )}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 font-display font-semibold">
                  {player.isAI ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                  {player.name}
                  {first && (
                    <span title={tr('First player', 'Първи играч')}>
                      <Crown className="h-4 w-4 text-amber-500" />
                    </span>
                  )}
                </span>
                {active && <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary">{tr('Playing', 'На ход')}</span>}
              </div>
              <ScoreDisplay breakdown={breakdown} options={state.options} />
              {player.secretCard && !player.isAI && active && state.phase === 'playing' && (
                <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <CardArt card={player.secretCard} width={26} minimal language={language} />
                  {tr('Your secret card (added at the end)', 'Тайната ти карта (добавя се накрая)')}
                </div>
              )}
            </button>
          );
        })}
        <p className="px-1 text-xs text-muted-foreground">
          {tr('Click a player to look at their diagram.', 'Натисни играч, за да видиш диаграмата му.')}
        </p>
      </aside>
    </div>
  );
}
