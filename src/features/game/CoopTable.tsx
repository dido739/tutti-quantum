import { useEffect, useMemo, useState } from 'react';
import { EyeOff, Layers, Shuffle, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { calculateScore, type CoopDrawChoice, type CoopState, type GridPosition, type ParticleCard } from '@/game';
import { useI18n } from '@/contexts/I18nContext';
import { GameBoard } from '@/features/board/GameBoard';
import { CardPicker, PlaceButton } from './TurnControls';
import { ScoreDisplay } from './ScoreDisplay';
import { usePlacement } from './usePlacement';

interface Props {
  state: CoopState;
  onPlace: (card: ParticleCard, position: GridPosition) => void;
  onDraw: (choice: CoopDrawChoice) => void;
}

/**
 * Cooperative mode: one shared diagram. Hands are secret, so between turns the
 * screen is covered until the next player is ready ("pass the device").
 */
export function CoopTable({ state, onPlace, onDraw }: Props) {
  const { tr } = useI18n();
  const [revealed, setRevealed] = useState(state.playerNames.length === 1);
  const placement = usePlacement(state.diagram);
  const name = state.playerNames[state.currentPlayerIndex];
  const hand = state.hands[state.currentPlayerIndex];
  const breakdown = useMemo(() => calculateScore(state.diagram, state.options), [state.diagram, state.options]);

  useEffect(() => {
    placement.reset();
    if (state.playerNames.length > 1) setRevealed(false);
  }, [state.currentPlayerIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="container mx-auto grid gap-6 px-4 py-6 lg:grid-cols-[1fr,320px]">
      <div className="space-y-4">
        {!revealed ? (
          <section className="tq-surface flex flex-col items-center gap-3 p-8 text-center">
            <EyeOff className="h-10 w-10 text-muted-foreground" />
            <h2 className="text-xl">{tr(`Pass the device to ${name}`, `Подай устройството на ${name}`)}</h2>
            <p className="max-w-md text-sm text-muted-foreground">
              {tr(
                'In co-op mode you must never tell the others which cards you hold. You may suggest where they could play.',
                'В кооперативния режим никога не казвай на другите какви карти имаш. Може да предлагаш къде да играят.',
              )}
            </p>
            <Button onClick={() => setRevealed(true)}>{tr('Show my cards', 'Покажи картите ми')}</Button>
          </section>
        ) : state.phase === 'draw' ? (
          <section className="tq-surface space-y-4 p-6 text-center">
            <h2 className="text-lg">{tr('Choose how to draw', 'Избери как да теглиш')}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button variant="outline" className="h-auto flex-col gap-1 whitespace-normal py-4" onClick={() => onDraw('keep')}>
                <Layers className="h-5 w-5" />
                <span className="font-semibold">{tr('Draw 1 card', 'Изтегли 1 карта')}</span>
                <span className="text-xs text-muted-foreground">
                  {tr('Keep your card and discard the top of the pile.', 'Запази картата си и изхвърли горната от тестето.')}
                </span>
              </Button>
              <Button variant="outline" className="h-auto flex-col gap-1 whitespace-normal py-4" onClick={() => onDraw('swap')}>
                <Shuffle className="h-5 w-5" />
                <span className="font-semibold">{tr('Swap for 2 new cards', 'Смени с 2 нови карти')}</span>
                <span className="text-xs text-muted-foreground">
                  {tr('Discard the card left in your hand and draw 2.', 'Изхвърли картата в ръката си и изтегли 2.')}
                </span>
              </Button>
            </div>
          </section>
        ) : (
          <CardPicker title={tr(`Hand: ${name}`, `Ръка: ${name}`)} cards={hand} placement={placement} />
        )}

        <section className="tq-surface space-y-3 p-4">
          <h2 className="text-lg">{tr('Shared diagram', 'Обща диаграма')}</h2>
          <GameBoard
            diagram={state.diagram}
            legalCells={revealed && state.phase === 'place' ? placement.legalCells : []}
            onCellClick={placement.chooseCell}
            ghost={placement.ghost}
            minHeight={320}
          />
          <PlaceButton placement={placement} onPlace={m => onPlace(m.card, m.position)} />
        </section>
      </div>

      <aside className="space-y-3">
        <div className="tq-surface p-3">
          <h3 className="mb-2 flex items-center gap-2 text-base"><Users className="h-4 w-4" />{tr('Team', 'Отбор')}</h3>
          <ul className="space-y-1 text-sm">
            {state.playerNames.map((n, i) => (
              <li key={n + i} className="flex justify-between">
                <span className={i === state.currentPlayerIndex ? 'font-semibold text-primary' : ''}>{n}</span>
                <span className="text-muted-foreground">{state.hands[i].length} {tr('cards', 'карти')}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">
            {tr(`Draw pile: ${state.deck.length} · discarded: ${state.discarded}`, `Тесте: ${state.deck.length} · изхвърлени: ${state.discarded}`)}
          </p>
        </div>
        <div className="tq-surface p-3">
          <ScoreDisplay breakdown={breakdown} options={state.options} />
          <p className="mt-2 text-xs text-muted-foreground">
            {tr('Any invalid vertex at the end means the team loses.', 'Всеки невалиден връх в края означава загуба за отбора.')}
          </p>
        </div>
      </aside>
    </div>
  );
}
