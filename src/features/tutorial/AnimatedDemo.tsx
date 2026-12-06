import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/contexts/I18nContext';
import {
  ATOM_DIAGRAM,
  calculateScore,
  createCard,
  getLegalPositions,
  ringOf,
  type GridPosition,
  type ParticleCard,
  type PlacedCard,
} from '@/game';
import { cn } from '@/lib/utils';
import { GameBoard } from '@/features/board/GameBoard';
import { CardArt } from '@/features/cards/CardArt';
import { PhysicsText } from '@/features/cards/PhysicsText';

interface DemoStep {
  title: [en: string, bg: string];
  text: [en: string, bg: string];
  diagram: PlacedCard[];
  centre?: ParticleCard[];
  highlightCentre?: number;
  legalCells?: GridPosition[];
  final?: boolean;
  advanced?: boolean;
}

const STEP_MS = 5200;

function buildSteps(): DemoStep[] {
  const [photon, e1, e2, q1, q2] = ATOM_DIAGRAM;
  const wrongE2: PlacedCard = { ...e2, id: 'wrong-e2', lines: [e2.lines[1], e2.lines[0]] };
  const centre = [createCard('gluon', 'c1'), { ...createCard('photon', 'c2') }, createCard('electron', 'c3')];

  return [
    {
      title: ['1. Take a card', '1. Вземи карта'],
      text: [
        'Each round a few cards are revealed in the centre. On your turn you take one and immediately add it to your own diagram.',
        'Всеки рунд в центъра се откриват няколко карти. На твоя ход вземаш една и веднага я добавяш към своята диаграма.',
      ],
      diagram: [],
      centre,
      highlightCentre: 1,
    },
    {
      title: ['2. The first card', '2. Първата карта'],
      text: ['Your first card can go anywhere.', 'Първата карта може да е където пожелаеш.'],
      diagram: [photon],
    },
    {
      title: ['3. Lines must meet', '3. Линиите трябва да се срещнат'],
      text: [
        'Every next card touches the diagram so that its line meets the end of another line. The dashed cells show the legal places.',
        'Всяка следваща карта докосва диаграмата така, че линията ѝ да стигне до края на друга линия. Пунктираните клетки са позволените места.',
      ],
      diagram: [photon],
      legalCells: getLegalPositions(createCard('electron'), [photon]),
    },
    {
      title: ['4. Charged particles have arrows', '4. Заредените частици имат стрелки'],
      text: [
        'Electrons and quarks carry an arrow. Turn the card to choose its direction.',
        'Електроните и кварките имат стрелка. Завърти картата, за да избереш посоката ѝ.',
      ],
      diagram: [photon, e1],
    },
    {
      title: ['5. A complete vertex', '5. Завършен връх'],
      text: [
        'Three lines meet at one point: a vertex. e⁻ e⁺ γ exists in nature (an electron emits light), so you score +3.',
        'Три линии се срещат в една точка: това е връх. e⁻ e⁺ γ съществува в природата (електрон излъчва светлина), затова печелиш +3.',
      ],
      diagram: [photon, e1, e2],
    },
    {
      title: ['6. Arrows must continue', '6. Стрелките трябва да продължават'],
      text: [
        'If both arrows point into the vertex, the charge would not be conserved. The vertex is invalid and costs 1 point.',
        'Ако и двете стрелки сочат към върха, зарядът не се запазва. Върхът е невалиден и отнема 1 точка.',
      ],
      diagram: [photon, wrongE2, e1],
    },
    {
      title: ['7. Watch your open vertices', '7. Внимавай с отворените върхове'],
      text: [
        'Two different particles at an open vertex (orange dot) cost 1 point at the end of the game, unless a third card completes a valid vertex.',
        'Две различни частици в отворен връх (оранжева точка) струват −1 в края на играта, освен ако трета карта не завърши валиден връх.',
      ],
      diagram: [photon, e1, e2, q1],
    },
    {
      title: ['8. Build real physics', '8. Строй истинска физика'],
      text: [
        'q q̄ γ gives +2. Together this diagram shows why atoms stay together: a photon binds an electron to a quark (expert scoring: +2 more).',
        'q q̄ γ дава +2. Заедно тази диаграма показва защо атомите се държат: фотон свързва електрон с кварк (експертно точкуване: още +2).',
      ],
      diagram: [photon, e1, e2, q1, q2],
    },
    {
      title: ['9. Closed loops', '9. Затворени цикли'],
      text: [
        'Advanced scoring: every closed loop of 6 cards with valid vertices is worth 2 bonus points.',
        'Разширено точкуване: всеки затворен цикъл от 6 карти с валидни върхове носи 2 бонус точки.',
      ],
      diagram: ringOf('gluon'),
      advanced: true,
    },
    {
      title: ['10. End of the game', '10. Край на играта'],
      text: [
        'When the pile is empty everyone adds their secret card. The most points wins; ties go to the fewest invalid vertices.',
        'Когато тестето свърши, всеки добавя тайната си карта. Печели най-много точки; при равенство – по-малко невалидни върхове.',
      ],
      diagram: ATOM_DIAGRAM,
      final: true,
    },
  ];
}

/** Auto-playing, step-by-step animated walkthrough of a turn ("demo video"). */
export function AnimatedDemo() {
  const { language, tr } = useI18n();
  const steps = useMemo(buildSteps, []);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const step = steps[index];
  const lang = language === 'bg' ? 1 : 0;
  const score = calculateScore(step.diagram, { final: step.final, advanced: step.advanced });

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (index === steps.length - 1) setPlaying(false);
      else setIndex(i => i + 1);
    }, STEP_MS);
    return () => window.clearTimeout(timer);
  }, [playing, index, steps.length]);

  const go = (i: number) => {
    setIndex(Math.max(0, Math.min(steps.length - 1, i)));
  };

  return (
    <div className="tq-surface overflow-hidden" role="region" aria-label={tr('Animated demo', 'Анимирано демо')}>
      <div className="grid gap-0 md:grid-cols-[1.3fr,1fr]">
        <div className="relative p-4">
          {step.centre && (
            <div className="mb-3 flex items-end justify-center gap-3">
              {step.centre.map((card, i) => (
                <div key={card.id} className={cn('rounded-xl p-1 transition-all duration-500', i === step.highlightCentre && '-translate-y-2 bg-primary/15 ring-2 ring-primary')}>
                  <CardArt card={card} width={70} language={language} />
                </div>
              ))}
            </div>
          )}
          <GameBoard
            key={index}
            diagram={step.diagram}
            legalCells={step.legalCells}
            cellSize={step.diagram.length > 5 ? 34 : 42}
            final={step.final}
            minHeight={step.centre ? 200 : 300}
          />
        </div>
        <div className="tq-hero flex flex-col justify-between gap-4 p-6 text-white">
          <div aria-live="polite">
            <p className="mb-1 text-xs uppercase tracking-widest text-white/70">
              {tr('Step', 'Стъпка')} {index + 1}/{steps.length}
            </p>
            <h3 className="mb-3 text-2xl">{step.title[lang]}</h3>
            <p className="text-white/90"><PhysicsText text={step.text[lang]} /></p>
          </div>
          <div className="space-y-3">
            <p className="font-display text-lg">
              {tr('Score', 'Точки')}: <span className="font-bold text-[hsl(var(--tq-yellow))]">{score.score}</span>
            </p>
            <div className="flex gap-1" role="tablist">
              {steps.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={s.title[lang]}
                  onClick={() => go(i)}
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/25"
                >
                  <span
                    key={i === index ? `active-${index}` : i}
                    className={cn('block h-full bg-white', i < index ? 'w-full' : 'w-0')}
                    style={i === index ? { width: '100%', animation: `demo-progress ${STEP_MS}ms linear`, animationPlayState: playing ? 'running' : 'paused' } : undefined}
                  />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Button size="icon" variant="secondary" onClick={() => go(index - 1)} disabled={index === 0} aria-label={tr('Previous', 'Назад')}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button size="icon" variant="secondary" onClick={() => (index === steps.length - 1 && !playing ? (go(0), setPlaying(true)) : setPlaying(p => !p))} aria-label={playing ? tr('Pause', 'Пауза') : tr('Play', 'Пусни')}>
                {playing ? <Pause className="h-4 w-4" /> : index === steps.length - 1 ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
              <Button size="icon" variant="secondary" onClick={() => go(index + 1)} disabled={index === steps.length - 1} aria-label={tr('Next', 'Напред')}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
