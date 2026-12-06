import type { ParticleType } from './types';

export interface ParticleInfo {
  type: ParticleType;
  /** Number of cards in the 44-card deck. */
  count: number;
  charged: boolean;
  symbol: string;
  antiSymbol?: string;
  name: { en: string; bg: string };
  antiName?: { en: string; bg: string };
  /** CSS custom property holding the HSL colour, see index.css. */
  cssVar: string;
}

export const PARTICLES: Record<ParticleType, ParticleInfo> = {
  quark: {
    type: 'quark',
    count: 13,
    charged: true,
    symbol: 'q',
    antiSymbol: 'q̄',
    name: { en: 'Quark', bg: 'Кварк' },
    antiName: { en: 'Antiquark', bg: 'Антикварк' },
    cssVar: '--particle-quark',
  },
  electron: {
    type: 'electron',
    count: 8,
    charged: true,
    symbol: 'e⁻',
    antiSymbol: 'e⁺',
    name: { en: 'Electron', bg: 'Електрон' },
    antiName: { en: 'Positron', bg: 'Позитрон' },
    cssVar: '--particle-electron',
  },
  gluon: {
    type: 'gluon',
    count: 12,
    charged: false,
    symbol: 'g',
    name: { en: 'Gluon', bg: 'Глуон' },
    cssVar: '--particle-gluon',
  },
  photon: {
    type: 'photon',
    count: 7,
    charged: false,
    symbol: 'γ',
    name: { en: 'Photon', bg: 'Фотон' },
    cssVar: '--particle-photon',
  },
  higgs: {
    type: 'higgs',
    count: 4,
    charged: false,
    symbol: 'H',
    name: { en: 'Higgs boson', bg: 'Хигс бозон' },
    cssVar: '--particle-higgs',
  },
};

export const PARTICLE_TYPES = Object.keys(PARTICLES) as ParticleType[];

export const DECK_SIZE = PARTICLE_TYPES.reduce((sum, t) => sum + PARTICLES[t].count, 0); // 44

export function isCharged(type: ParticleType): boolean {
  return PARTICLES[type].charged;
}

/**
 * The seven valid complete vertices from the official rules.
 * Charged particles always appear in pairs whose arrows must continue
 * through the vertex (one arrow in, one arrow out).
 */
export interface VertexRule {
  particles: [ParticleType, ParticleType, ParticleType];
  points: 2 | 3 | 4 | 6;
  label: string;
  description: { en: string; bg: string };
}

export const VERTEX_RULES: VertexRule[] = [
  {
    particles: ['quark', 'quark', 'photon'],
    points: 2,
    label: 'q q̄ γ',
    description: { en: 'A quark emits or absorbs light', bg: 'Кварк излъчва или поглъща светлина' },
  },
  {
    particles: ['quark', 'quark', 'gluon'],
    points: 2,
    label: 'q q̄ g',
    description: { en: 'Strong force between quarks', bg: 'Силно взаимодействие между кварки' },
  },
  {
    particles: ['gluon', 'gluon', 'gluon'],
    points: 2,
    label: 'g g g',
    description: { en: 'Gluons interact with each other', bg: 'Глуоните взаимодействат помежду си' },
  },
  {
    particles: ['quark', 'quark', 'higgs'],
    points: 3,
    label: 'q q̄ H',
    description: { en: 'Quarks get their mass from the Higgs', bg: 'Кварките получават маса от Хигс' },
  },
  {
    particles: ['electron', 'electron', 'photon'],
    points: 3,
    label: 'e⁻ e⁺ γ',
    description: { en: 'Electromagnetism: electron and light', bg: 'Електромагнетизъм: електрон и светлина' },
  },
  {
    particles: ['electron', 'electron', 'higgs'],
    points: 4,
    label: 'e⁻ e⁺ H',
    description: { en: 'The electron gets its mass from the Higgs', bg: 'Електронът получава маса от Хигс' },
  },
  {
    particles: ['higgs', 'higgs', 'higgs'],
    points: 6,
    label: 'H H H',
    description: { en: 'Higgs self-coupling, the rarest process', bg: 'Хигс си взаимодейства сам, най-рядкото' },
  },
];

/** Players → cards revealed per round and number of rounds (official table). */
export const ROUND_TABLE: Record<number, { cards: number; rounds: number; discard: number }> = {
  2: { cards: 3, rounds: 14, discard: 0 },
  3: { cards: 4, rounds: 9, discard: 5 },
  4: { cards: 5, rounds: 8, discard: 0 },
};

/** Cooperative mode result table from the rules. */
export const COOP_RATINGS: { min: number; en: string; bg: string }[] = [
  { min: 39, en: 'You will probably win the next Nobel Prize!', bg: 'Вероятно ще спечелите следващата Нобелова награда!' },
  { min: 35, en: 'You should consider doing a PhD in Particle Physics!', bg: 'Помислете за докторантура по физика на елементарните частици!' },
  { min: 32, en: 'You must have worked as a team of real experimental physicists!', bg: 'Работили сте като екип от истински физици експериментатори!' },
  { min: 29, en: 'You are starting to understand the secrets of fundamental particles, but communicate better next time!', bg: 'Започвате да разбирате тайните на частиците, но комуникирайте по-добре!' },
  { min: 26, en: 'The secrets of fundamental particles lie before you, keep studying!', bg: 'Тайните на частиците са пред вас, учете още!' },
  { min: -Infinity, en: 'Be more careful around subatomic particles. Study more and try again!', bg: 'Бъдете по-внимателни със субатомните частици. Учете и опитайте пак!' },
];
