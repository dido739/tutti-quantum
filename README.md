# Tutti Quantum

An educational digital adaptation of the board game **Tutti Quantum**: players connect elementary-particle cards into Feynman diagrams. Each vertex where three lines meet must be a process that exists in nature; rarer processes score more.

> Game design: Tutti Quantum by EPFL+ECAL Lab and the University of Geneva (UNSOLVeD), published by Helvetiq. This is an unofficial, non-commercial educational adaptation. **All code and all card artwork in this repository are original** (the cards are drawn as SVG from the game data). The official rulebook and printed artwork are not included.

## Features

- **All modes from the rulebook**
  - Competitive, 2–4 players: hot-seat, against 1–3 AI players, or online (Supabase Realtime)
  - Cooperative, 1–4 players: one shared diagram, 2 secret cards per hand, keep/swap draw choice, win only with no invalid vertex, rating table from the rules
  - Advanced scoring: +2 per valid closed loop of 6 cards
  - Expert scoring: four physics sub-diagrams (atoms, blue sky, Nobel 2004, Higgs discovery)
- **Faithful rules engine** (`src/game`, pure TypeScript, no React): 44-card deck, straight particle lines between opposite hexagon corners, the seven valid vertices, arrow (charge) continuity, incomplete vertices, secret cards, official turn order and tie-breakers
- **AI**: easy (random legal move), medium (one of the 3 best), hard (depth-2 expectimax over the unseen cards)
- **Animated “How to play”** walkthrough, card gallery and vertex examples rendered by the real engine
- **Light and dark theme** in the colours of the printed game, Bulgarian (default) and English UI

## Tech Stack

- React + TypeScript + Vite
- Tailwind CSS + shadcn/ui
- Supabase (`auth`, `database`, `realtime`)
- Vitest + Testing Library

## Getting Started

### 1) Install dependencies

```bash
npm install
```

### 2) Configure environment variables

Create a `.env` file (or copy from `.env.example`) with:

```dotenv
VITE_SUPABASE_PROJECT_ID="your-project-id"
VITE_SUPABASE_URL="https://your-project-id.supabase.co"
VITE_SUPABASE_ANON_KEY="your-anon-key"
# Optional legacy alias:
# VITE_SUPABASE_PUBLISHABLE_KEY="your-anon-key"
```

### 3) Run the app

```bash
npm run dev
```

### 4) Run tests

```bash
npm run test
```

## Supabase Setup

This project expects a configured Supabase project with the SQL migrations in `supabase/migrations` applied.

If you use the Supabase CLI:

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

## Available Scripts

- `npm run dev` - start Vite dev server
- `npm run build` - production build
- `npm run build:dev` - development-mode build
- `npm run preview` - preview built app
- `npm run lint` - run ESLint
- `npm run typecheck` - TypeScript check
- `npm run test` - run tests once
- `npm run test:watch` - run tests in watch mode

## Project Structure

```
src/
  game/                 Pure rules engine (unit tested, no React)
    types.ts            Domain types
    particles.ts        Deck composition, the 7 vertex rules, round table, co-op ratings
    hex.ts              Hexagon geometry (axial coordinates, corners)
    deck.ts             Deck, shuffle, rotation, arrow direction
    vertices.ts         Grouping line ends into vertices and validating them
    placement.ts        Placement rules (adjacent + lines must meet)
    scoring.ts          Score, loops, expert missions, ranking/tie-breaks
    competitive.ts      Competitive game state machine (rounds, secret cards)
    cooperative.ts      Cooperative game state machine
    ai.ts               Heuristic evaluation and expectimax AI
    examples.ts         Ready-made diagrams for the tutorial and tests
    __tests__/          Vitest unit tests
  features/
    cards/              SVG card artwork
    board/              Hex board with legal cells and vertex markers
    game/               Game tables, hooks (usePlacement, useCompetitiveGame), dialogs
    tutorial/           Animated demo
    home/               Home page hero
    theme/              Light/dark theme
  pages/                Route pages
  components/           Shared UI (shadcn/ui) and app-level components
  contexts/             Auth and i18n
  integrations/supabase Supabase client and types
supabase/
  migrations/           Database, RLS and security migrations
  functions/            Edge Functions (login-with-username)
```

## Security notes

- `get_email_for_username` is no longer callable by the browser. Username login goes through the `login-with-username` Edge Function, which never returns the e-mail. Deploy it with `npx supabase functions deploy login-with-username` and apply the new migration with `npx supabase db push`.

## Notes

- Online mode requires valid Supabase env values.
- If registration or multiplayer writes fail, verify migrations and RLS policies are applied.
- Language preference is persisted locally in the browser.
