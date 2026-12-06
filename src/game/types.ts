/**
 * Core domain types for Tutti Quantum.
 *
 * Geometry: the board is a grid of pointy-top hexagons addressed with axial
 * coordinates (q, r). Every card carries one particle line that runs through
 * the centre of the hexagon from one corner to the opposite corner. Corners are
 * numbered clockwise starting from the top: 0 = top, 1 = top-right,
 * 2 = bottom-right, 3 = bottom, 4 = bottom-left, 5 = top-left.
 * A corner is shared by exactly three hexagons; that shared point is a vertex.
 */

export type ParticleType = 'quark' | 'electron' | 'photon' | 'gluon' | 'higgs';

/** Kept for backwards compatibility with diagrams saved by older versions. */
export type LegacyParticleType = ParticleType | 'antiquark' | 'positron';

export interface GridPosition {
  q: number;
  r: number;
}

export interface ParticleCard {
  id: string;
  type: ParticleType;
  /** The two corners the particle line touches: always [c, (c + 3) % 6]. */
  lines: number[];
  /**
   * For charged particles (quarks, electrons): the arrow flows from lines[0]
   * to lines[1] when 'in' (default) and the other way when 'out'.
   */
  arrowDirection?: 'in' | 'out';
  /** Rotation in degrees (multiple of 60), used for display only. */
  rotation: number;
}

export interface PlacedCard extends ParticleCard {
  position: GridPosition;
}

export type VertexStatus = 'ignored' | 'valid' | 'invalid';

export interface Vertex {
  /** Stable string key of the point in board space. */
  key: string;
  /** Point in board space (hex radius = 1), useful for drawing markers. */
  point: { x: number; y: number };
  cards: PlacedCard[];
  isComplete: boolean;
  status: VertexStatus;
  /** Points awarded (complete valid), -1 (invalid) or 0. */
  points: number;
  /** Human readable rule name, e.g. "q q̄ g". */
  label?: string;
}

export interface ScoringOptions {
  /** Count incomplete vertices too (end of game rule). */
  final?: boolean;
  /** Advanced scoring: +2 per valid closed loop of 6 cards. */
  advanced?: boolean;
  /** Expert scoring: bonus points for the four physics sub-diagrams. */
  expert?: boolean;
}

export interface MissionResult {
  id: MissionId;
  points: number;
}

export type MissionId = 'atoms' | 'blueSky' | 'nobel2004' | 'higgsDiscovery';

export interface ScoreBreakdown {
  score: number;
  validVertices: number;
  invalidVertices: number;
  loops: number;
  missions: MissionResult[];
  /** How many complete valid vertices of each value (used for tie-breaks). */
  vertexValues: Record<2 | 3 | 4 | 6, number>;
}

export type GameMode = 'competitive' | 'cooperative';

export interface GameOptions {
  advanced: boolean;
  expert: boolean;
}

export interface PlayerState {
  id: string;
  name: string;
  diagram: PlacedCard[];
  secretCard: ParticleCard | null;
  score: number;
  invalidVertices: number;
  isAI?: boolean;
}

export interface GameState {
  deck: ParticleCard[];
  centerCards: ParticleCard[];
  players: PlayerState[];
  currentPlayerIndex: number;
  /** Player who opened the current round (holds the first-player pawn). */
  firstPlayerIndex: number;
  /** How many cards have been taken in the current round. */
  turnInRound: number;
  round: number;
  maxRounds: number;
  /** 'secret': the rounds are over and players add their secret card. */
  phase: 'playing' | 'secret' | 'finished';
  mode: GameMode;
  options: GameOptions;
}
