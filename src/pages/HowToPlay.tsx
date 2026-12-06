import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, HeartHandshake, Repeat, Star, Swords, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/contexts/I18nContext';
import {
  ATOM_DIAGRAM,
  COOP_RATINGS,
  PARTICLES,
  PARTICLE_TYPES,
  ROUND_TABLE,
  VERTEX_RULES,
  createCard,
  ringOf,
  vertexOf,
  vertexExample,
  type MissionId,
} from '@/game';
import { GameBoard } from '@/features/board/GameBoard';
import { CardArt } from '@/features/cards/CardArt';
import { PhysicsText } from '@/features/cards/PhysicsText';
import { MISSION_TEXT } from '@/features/game/missions';
import { AnimatedDemo } from '@/features/tutorial/AnimatedDemo';

const PARTICLE_TEXT = {
  quark: ['Matter particles inside protons and neutrons. Their arrow shows the flow of charge (quark or antiquark).', 'Частици на материята в протоните и неутроните. Стрелката показва потока на заряда (кварк или антикварк).'],
  electron: ['The light charged particle around every atom. The arrow tells an electron (e⁻) from a positron (e⁺).', 'Леката заредена частица около всеки атом. Стрелката различава електрон (e⁻) от позитрон (e⁺).'],
  gluon: ['Carries the strong force that glues quarks together. Gluons also interact with each other.', 'Пренася силното взаимодействие, което „лепи“ кварките. Глуоните взаимодействат и помежду си.'],
  photon: ['The particle of light. It carries the electromagnetic force between charged particles.', 'Частицата на светлината. Пренася електромагнитната сила между заредените частици.'],
  higgs: ['Gives mass to quarks and electrons. Discovered at CERN in 2012 – the rarest card.', 'Дава маса на кварките и електроните. Открит в CERN през 2012 г. – най-рядката карта.'],
} as const;

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 space-y-4">
      <h2 className="text-2xl md:text-3xl">{title}</h2>
      {children}
    </section>
  );
}

export default function HowToPlay() {
  const { language, tr } = useI18n();
  const lang = language === 'bg' ? 1 : 0;

  return (
    <div className="min-h-screen">
      <header className="tq-hero text-white">
        <div className="container mx-auto px-4 py-10 md:py-14 md:pr-56">
          <Button asChild variant="ghost" size="sm" className="mb-6 text-white hover:bg-white/10 hover:text-white">
            <Link to="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              {tr('Home', 'Начало')}
            </Link>
          </Button>
          <h1 className="mb-3 text-4xl md:text-5xl">{tr('How to play', 'Как се играе')}</h1>
          <p className="max-w-2xl text-lg text-white/85">
            {tr(
              'Build Feynman diagrams: drawings physicists use for particle interactions. Connect particle cards so that their lines meet at vertices that exist in nature. Rarer processes score more.',
              'Строй диаграми на Файнман – рисунки, с които физиците описват взаимодействията на частиците. Свързвай картите така, че линиите им да се срещат във върхове, които съществуват в природата. По-редките процеси носят повече точки.',
            )}
          </p>
          <nav className="mt-6 flex flex-wrap gap-2 text-sm" aria-label={tr('Contents', 'Съдържание')}>
            {[
              ['#demo', tr('Demo', 'Демо')],
              ['#cards', tr('Cards', 'Карти')],
              ['#vertices', tr('Vertices', 'Върхове')],
              ['#turn', tr('A round', 'Рунд')],
              ['#modes', tr('Game modes', 'Режими')],
            ].map(([href, label]) => (
              <a key={href} href={href} className="rounded-full bg-white/15 px-3 py-1 hover:bg-white/25">
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="container mx-auto max-w-5xl space-y-14 px-4 py-12">
        <Section id="demo" title={tr('Watch a turn (2-minute demo)', 'Виж как се играе (демо за 2 минути)')}>
          <AnimatedDemo />
        </Section>

        <Section id="cards" title={tr('The 44 particle cards', '44-те карти с частици')}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PARTICLE_TYPES.map(type => {
              const info = PARTICLES[type];
              return (
                <article key={type} className="tq-surface flex gap-4 p-4">
                  <CardArt card={createCard(type)} width={80} language={language} className="shrink-0" />
                  <div>
                    <h3 className="text-lg">
                      {info.name[language]} <span className="text-muted-foreground">(<PhysicsText text={`${info.symbol}${info.antiSymbol ? ` / ${info.antiSymbol}` : ''}`} />)</span>
                    </h3>
                    <p className="text-xs font-medium text-primary">× {info.count} {tr('cards', 'карти')}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{PARTICLE_TEXT[type][lang]}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </Section>

        <Section id="vertices" title={tr('The seven valid vertices', 'Седемте валидни върха')}>
          <p className="text-muted-foreground">
            {tr(
              'A vertex is the point where three card lines meet. Only these seven combinations exist in nature. Charged particles (arrows) must come in pairs whose arrows continue through the vertex.',
              'Връх е точката, в която се срещат линиите на три карти. Само тези седем комбинации съществуват в природата. Заредените частици (със стрелки) идват по двойки и стрелките им продължават през върха.',
            )}
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VERTEX_RULES.map(rule => (
              <article key={rule.label} className="tq-surface p-3">
                <GameBoard diagram={vertexExample(rule)} cellSize={28} minHeight={140} />
                <div className="mt-2 flex items-baseline justify-between">
                  <h3 className="text-lg"><PhysicsText text={rule.label} /></h3>
                  <span className="font-display text-lg font-bold text-success">+{rule.points}</span>
                </div>
                <p className="text-xs text-muted-foreground">{rule.description[language]}</p>
              </article>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <article className="tq-surface p-4">
              <GameBoard diagram={vertexOf({ type: 'quark', arrow: 'in' }, { type: 'quark', arrow: 'in' }, { type: 'gluon' })} cellSize={22} minHeight={140} />
              <h3 className="mt-2 text-base">{tr('Invalid complete vertex: −1', 'Невалиден завършен връх: −1')}</h3>
              <p className="text-xs text-muted-foreground">{tr('Any other combination, or arrows that do not continue.', 'Всяка друга комбинация или стрелки, които не продължават.')}</p>
            </article>
            <article className="tq-surface p-4">
              <GameBoard diagram={vertexOf({ type: 'photon' }, { type: 'photon' })} cellSize={22} minHeight={140} final />
              <h3 className="mt-2 text-base">{tr('Incomplete, same particle: 0', 'Незавършен, еднакви частици: 0')}</h3>
              <p className="text-xs text-muted-foreground">{tr('Two of the same particle at an open point are fine.', 'Две еднакви частици в отворена точка са наред.')}</p>
            </article>
            <article className="tq-surface p-4">
              <GameBoard diagram={vertexOf({ type: 'quark', arrow: 'in' }, { type: 'gluon' })} cellSize={22} minHeight={140} final />
              <h3 className="mt-2 text-base">{tr('Incomplete, different particles: −1', 'Незавършен, различни частици: −1')}</h3>
              <p className="text-xs text-muted-foreground">{tr('Counted at the end of the game. Single line ends are ignored.', 'Брои се в края на играта. Единични краища на линии не се броят.')}</p>
            </article>
          </div>
        </Section>

        <Section id="turn" title={tr('A round, step by step', 'Един рунд стъпка по стъпка')}>
          <ol className="grid gap-3 md:grid-cols-2">
            {[
              tr('Setup: shuffle the 44 cards. With 3 players remove 5 cards. Each player gets one secret card.', 'Подготовка: разбъркай 44-те карти. При 3 играчи махни 5 карти. Всеки получава една тайна карта.'),
              tr('Reveal cards in the centre (see the table). The first player takes one and places it in their diagram.', 'Открий карти в центъра (виж таблицата). Първият играч взима една и я поставя в диаграмата си.'),
              tr('Play continues clockwise; the first player also takes the last card. Then the first-player pawn moves on.', 'Играта продължава по часовниковата стрелка; първият играч взима и последната карта. После жетонът „първи играч“ се предава.'),
              tr('New cards are revealed and the next round begins, until the pile is empty.', 'Откриват се нови карти и започва следващ рунд, докато тестето свърши.'),
              tr('Everyone adds their secret card, then incomplete vertices are counted.', 'Всеки добавя тайната си карта и се броят незавършените върхове.'),
              tr('Most points wins. Ties: fewest invalid vertices, then most 6-, 4-, 3- and 2-point vertices.', 'Печели най-много точки. При равенство: по-малко невалидни върхове, после повече върхове за 6, 4, 3 и 2 точки.'),
            ].map((text, i) => (
              <li key={i} className="tq-surface flex gap-3 p-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-display font-bold text-primary-foreground">{i + 1}</span>
                <p className="text-sm">{text}</p>
              </li>
            ))}
          </ol>
          <div className="tq-surface overflow-x-auto p-4">
            <table className="w-full text-left text-sm">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="py-1">{tr('Players', 'Играчи')}</th>
                  <th>{tr('Cards per round', 'Карти на рунд')}</th>
                  <th>{tr('Rounds', 'Рундове')}</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(ROUND_TABLE).map(([players, row]) => (
                  <tr key={players} className="border-t">
                    <td className="py-1.5 font-semibold">{players}</td>
                    <td>{row.cards}</td>
                    <td>{row.rounds}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="modes" title={tr('Game modes and variants', 'Режими и варианти')}>
          <div className="grid gap-4 md:grid-cols-2">
            <article className="tq-surface space-y-2 p-5">
              <h3 className="flex items-center gap-2 text-xl"><Swords className="h-5 w-5 text-primary" />{tr('Competitive', 'Състезателен')}</h3>
              <p className="text-sm text-muted-foreground">
                {tr('2–4 players, each builds their own diagram. Play locally, against the computer or online.', '2–4 играчи, всеки строи своя диаграма. Играй на едно устройство, срещу компютъра или онлайн.')}
              </p>
            </article>
            <article className="tq-surface space-y-2 p-5">
              <h3 className="flex items-center gap-2 text-xl"><HeartHandshake className="h-5 w-5 text-accent" />{tr('Cooperative', 'Кооперативен')}</h3>
              <p className="text-sm text-muted-foreground">
                {tr(
                  'Everyone builds one shared diagram. Each player holds 2 secret cards. After playing a card, either draw 1 and discard the top of the pile, or discard your last card and draw 2. Never tell the others your cards! If the final diagram has any invalid vertex, the team loses.',
                  'Всички строят една обща диаграма. Всеки държи 2 тайни карти. След като изиграеш карта, или теглиш 1 и изхвърляш горната от тестето, или изхвърляш последната си карта и теглиш 2. Не казвай на другите какви карти имаш! Ако крайната диаграма има невалиден връх, отборът губи.',
                )}
              </p>
              <ul className="space-y-0.5 text-xs">
                {COOP_RATINGS.slice(0, 3).map(r => (
                  <li key={r.min}>
                    <span className="font-semibold">≥ {r.min}:</span> {r[language]}
                  </li>
                ))}
              </ul>
            </article>
            <article className="tq-surface space-y-2 p-5">
              <h3 className="flex items-center gap-2 text-xl"><Repeat className="h-5 w-5 text-particle-photon" />{tr('Advanced scoring', 'Разширено точкуване')}</h3>
              <p className="text-sm text-muted-foreground">
                {tr('+2 for every closed loop of 6 cards whose 6 vertices are all valid (complete or not).', '+2 за всеки затворен цикъл от 6 карти, чиито 6 върха са валидни (завършени или не).')}
              </p>
              <GameBoard diagram={ringOf('photon')} cellSize={20} minHeight={150} />
            </article>
            <article className="tq-surface space-y-2 p-5">
              <h3 className="flex items-center gap-2 text-xl"><Star className="h-5 w-5 text-amber-500" />{tr('Expert scoring', 'Експертно точкуване')}</h3>
              <p className="text-sm text-muted-foreground">
                {tr('Bonus points for real physics processes. Only with 2 players or in co-op.', 'Бонус точки за истински физични процеси. Само при 2 играчи или в кооперативен режим.')}
              </p>
              <ul className="space-y-1 text-sm">
                {(Object.keys(MISSION_TEXT) as MissionId[]).map(id => (
                  <li key={id}>
                    <span className="font-semibold">{MISSION_TEXT[id][language]}</span>{' '}
                    <span className="text-muted-foreground">– <PhysicsText text={lang ? MISSION_TEXT[id].descBg : MISSION_TEXT[id].descEn} /></span>
                  </li>
                ))}
              </ul>
              <GameBoard diagram={ATOM_DIAGRAM} cellSize={20} minHeight={150} />
            </article>
          </div>
        </Section>

        <section className="tq-hero flex flex-col items-center gap-4 rounded-3xl p-8 text-center text-white">
          <Trophy className="h-10 w-10 text-[hsl(var(--tq-yellow))]" />
          <h2 className="text-3xl">{tr('Ready to play?', 'Готов ли си?')}</h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="bg-white text-[hsl(var(--tq-indigo))] hover:bg-white/90">
              <Link to="/ai-game">
                {tr('Play vs AI', 'Игра срещу ИИ')}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/60 bg-transparent text-white hover:bg-white/10 hover:text-white">
              <Link to="/local-game">{tr('Local game', 'Игра на едно устройство')}</Link>
            </Button>
          </div>
          <p className="max-w-2xl text-xs text-white/70">
            {tr(
              'Rules adapted from Tutti Quantum (EPFL+ECAL Lab, University of Geneva, Helvetiq). This is an unofficial educational adaptation with original artwork.',
              'Правилата са по Tutti Quantum (EPFL+ECAL Lab, Женевски университет, Helvetiq). Това е неофициална образователна адаптация с оригинална графика.',
            )}
          </p>
        </section>
      </main>
    </div>
  );
}
