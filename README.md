# Social IQ — Master Every Conversation

Interactive, mobile-first prototype of an AI communication-skills trainer.
React 18 + TypeScript + Tailwind CSS + Lucide + Recharts, built with Vite.

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + single-file build in dist/index.html
```

## Journey
Onboarding (goals → challenges → confidence check → plan → plans) → Today dashboard →
Explore / scenario detail → Practice Studio (text or voice, hints, pause/restart/finish) →
Results (5 skill scores, what went well, growth areas, rewrites, alternative responses, retry) →
Progress (radar, trend, activity, milestones, history) → Profile & subscription. Plus the AI Coach
(paste a situation → readings, responses in four tones, a custom rehearsal).

## Architecture
- `src/data/` — curated content: 6 paths, 12 characters, 19 branching scenarios, plans.
- `src/services/` — integration seams. `ai.engine` (role-play), `ai.coach` (situation analysis),
  `voice`, `billing`, `auth`. All are **simulated** mocks; replace them with real
  implementations (LLM via your backend, STT/TTS, App Store/Stripe, accounts) behind the same interfaces in
  `src/services/ai/types.ts`.
- `src/services/ai/analyzer.ts` — rule-based turn analysis (apologies, hedges, "I" statements,
  acknowledgement, specific asks, heated wording) that drives character adaptation and feedback.
- `src/state/` — reducer store persisted to `localStorage` (`socialiq.v1`), selectors, and navigation.
- `tailwind.config.js` — design tokens (ivory, plum, navy, lavender, sage, clay; Instrument Serif + Inter).

Scores are educational feedback, not psychological assessments.

## Product direction
See [docs/PRODUCT_PLAN.md](docs/PRODUCT_PLAN.md) for the plan to evolve Social IQ into
"goals that need a conversation": goals with WOOP framing, a generated conversation map,
rehearsal in the Practice Studio, a goal board, archetype mentors and a working-style profile.
