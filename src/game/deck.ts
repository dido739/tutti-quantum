import { PARTICLES, PARTICLE_TYPES } from './particles';
import type { LegacyParticleType, ParticleCard, ParticleType } from './types';
import { normalizeCorner } from './hex';

export type Random = () => number;

let fallbackCounter = 0;

export function generateId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID().slice(0, 12);
  }
  fallbackCounter += 1;
  return `${Date.now().toString(36)}${fallbackCounter.toString(36)}`;
}

export function createCard(type: ParticleType, id: string = generateId()): ParticleCard {
  return {
    id,
    type,
    lines: [0, 3],
    arrowDirection: PARTICLES[type].charged ? 'in' : undefined,
    rotation: 0,
  };
}

/** Fisher–Yates shuffle. Returns a new array. */
export function shuffleDeck<T>(deck: readonly T[], random: Random = Math.random): T[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/** The full 44-card deck (13 quarks, 8 electrons, 12 gluons, 7 photons, 4 Higgs), shuffled. */
export function createDeck(random: Random = Math.random): ParticleCard[] {
  const deck: ParticleCard[] = [];
  PARTICLE_TYPES.forEach(type => {
    for (let i = 0; i < PARTICLES[type].count; i++) deck.push(createCard(type));
  });
  return shuffleDeck(deck, random);
}

/** Rotate a card clockwise by a multiple of 60 degrees. */
export function rotateCard<T extends ParticleCard>(card: T, degrees: number): T {
  const steps = Math.round(degrees / 60);
  return {
    ...card,
    lines: card.lines.map(l => normalizeCorner(l + steps)),
    rotation: (((card.rotation + steps * 60) % 360) + 360) % 360,
  };
}

/** The six distinct orientations of a card (3 for neutral particles). */
export function orientations<T extends ParticleCard>(card: T): T[] {
  const count = PARTICLES[normalizeType(card.type)].charged ? 6 : 3;
  return Array.from({ length: count }, (_, i) => rotateCard(card, i * 60));
}

/** Corner where the arrow of a charged card starts and ends. */
export function arrowFlow(card: ParticleCard): { from: number; to: number } {
  const [a, b] = card.lines;
  return card.arrowDirection === 'out' ? { from: b, to: a } : { from: a, to: b };
}

/** Maps legacy 'antiquark'/'positron' cards from old saves to the new model. */
export function normalizeType(type: LegacyParticleType): ParticleType {
  if (type === 'antiquark') return 'quark';
  if (type === 'positron') return 'electron';
  return type;
}

/**
 * Upgrade cards saved by older versions (which used random multi-line
 * configurations) to the official straight-line cards.
 */
export function normalizeCard<T extends ParticleCard>(card: T): T {
  const type = normalizeType(card.type as LegacyParticleType);
  const first = normalizeCorner(card.lines?.[0] ?? 0);
  const valid = card.lines?.length === 2 && normalizeCorner(card.lines[1]) === normalizeCorner(first + 3);
  return {
    ...card,
    type,
    lines: valid ? card.lines.map(normalizeCorner) : [first, normalizeCorner(first + 3)],
    arrowDirection: PARTICLES[type].charged ? card.arrowDirection ?? 'in' : undefined,
  };
}
