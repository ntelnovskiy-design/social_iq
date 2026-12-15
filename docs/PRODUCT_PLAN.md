# Social IQ: Goals That Need a Conversation

Product and build plan for evolving the Social IQ prototype from a conversation-practice app into a goal-achievement app with conversation rehearsal at its core.

Status: proposal · Owner: product · Last updated: December 2026

---

## 1. The decision in one paragraph

We are not pivoting to a general "goal achiever". That category is crowded (habit trackers, AI life coaches, journaling apps, ChatGPT itself) and suffers from steep post-January drop-off. Instead, Social IQ becomes **the app for goals that are blocked by a conversation**. A user sets a goal ("Get promoted to senior by June"), the coach maps the conversations that goal requires, the user rehearses each one in the existing Practice Studio, and a visual goal board tracks progress until the real conversations happen. This keeps our sharpest differentiator (structured, scored rehearsal) and adds what the current product lacks: a multi-week reason to return and a reason to keep paying.

**Positioning line:** *Most goals are blocked by a conversation you haven't had. Rehearse it.*

---

## 2. Why this shape

| Problem with the current product | How the goal layer addresses it |
|---|---|
| Usage is episodic: people want practice before a specific conversation, not daily | A goal spans weeks and contains several conversations, giving a natural cadence |
| "Duolingo for social skills" daily streaks feel forced for this need | Progress is measured in milestones toward the user's own goal, not streaks |
| $24.99/month is hard to justify for occasional use | Users pay while actively pursuing a goal, with clear value per goal |
| ChatGPT can role-play for free | We add structure ChatGPT lacks: goal → conversation map → scored rehearsal → real-world follow-through |

What we deliberately avoid:
- **Generic goal tracking** (water intake, reading habits). Out of scope unless a conversation is involved.
- **Celebrity impersonation.** Legal and trust risk (see section 7).
- **Unvalidated personality typing** (MBTI, Enneagram labels). Conflicts with our "never label people" principle.

---

## 3. Target user and jobs to be done

Primary: professionals aged 25–45 with a concrete goal that depends on other people.

| Goal type | Example goal | Conversations it needs |
|---|---|---|
| Career growth | Get promoted to senior by June | Align on expectations with manager; ask for stretch work; negotiate title and pay |
| Boundaries | Protect my weekends | Say no to a recurring request; reset expectations with a manager; tell family |
| Relationships | Feel closer to my partner | Share an unmet need; agree on a weekly ritual; repair after an argument |
| Confidence | Build a network in my new city | Open a conversation at an event; turn an acquaintance into a friend; follow up |
| Leadership | Become a manager people trust | Give hard feedback; handle a passed-over report; run a difficult 1:1 |
| Venture | Land my first three clients | Pitch; handle price objections; ask for referrals |

Job statement: *"When I have a goal that depends on someone else saying yes, help me figure out what to say, practise it until I'm ready, and actually have the conversation."*

---

## 4. Core loop

```
Set goal ──▶ Coach maps conversations ──▶ Rehearse each one ──▶ Have it for real ──▶ Log outcome
   ▲                                                                                    │
   └──────────────── Goal board updates, next conversation unlocks ◀────────────────────┘
```

1. **Set a goal** (guided, about 2 minutes). Free text plus a deadline, refined by the coach into a specific, measurable outcome.
2. **WOOP framing.** The coach asks for the Wish, best Outcome, main Obstacle and an if-then Plan (Oettingen's mental contrasting method). This counters the known risk that pure visualisation of success lowers effort.
3. **Conversation map.** The coach proposes 3–5 conversations, each with who, why, suggested timing and difficulty. The user can edit, reorder or remove.
4. **Rehearse.** Each conversation opens in the existing Practice Studio with a character matched to the person involved, pre-filled with the user's context.
5. **Real-world step.** After a good rehearsal, the user schedules the real conversation (date and optional reminder).
6. **Log the outcome.** Went well / partly / not yet, plus a one-line note. The coach suggests the next step, and the goal board updates.
7. **Weekly check-in.** A short review: progress, what blocked you, the next conversation.

---

## 5. Feature specification

### 5.1 Goals (new, core)
- Create, edit, pause, complete and archive goals. Free tier: 1 active goal. Premium: 3. Elite: unlimited.
- Fields: title, outcome, deadline, why it matters, WOOP (wish, outcome, obstacle, if-then plan), category (maps to existing learning paths), status.
- Goal detail screen: progress ring, conversation map, next action, history of rehearsals and real-world outcomes.

### 5.2 Conversation map (new, core)
- Generated by the coach from the goal; editable.
- Each item: counterpart (role, relationship, communication style), objective, suggested date, status (`planned → rehearsed → scheduled → done`), linked rehearsal sessions, real-world outcome.
- Items can link to an existing library scenario or generate a custom scenario (the existing `CoachAnalysis.scenario` path).

### 5.3 Goal board (new, differentiator for sharing)
- A canvas per goal (and an overview board across goals) holding stickers.
- **Generated stickers:** the user describes an image ("me presenting to the board, confident"), and an image model returns a sticker-style illustration with a transparent background, in our ember style. 3 per month free; more on paid tiers.
- **Milestone stickers:** each conversation in the map has a sticker that starts greyed and becomes coloured when the real conversation is logged. Visualisation is tied to action, not fantasy.
- Every sticker card shows the obstacle and if-then plan on flip (WOOP), not just the dream image.
- Drag, resize and arrange; export the board as an image for sharing (the main growth loop).
- Safety: no generation of real people's likenesses; content filter on prompts; images stay private unless exported.

### 5.4 Mentors (replaces "talk with famous people")
- **Archetype mentors**, original characters with clear perspectives:
  - *The Founder Who Failed Twice*: persistence and asking for help
  - *The Stoic*: focus on what you control
  - *The Negotiator*: anchoring, trade-offs, walking away
  - *The Diplomat*: empathy, framing, saving face
  - *The Coach*: accountability and next actions
- **Historical public-domain voices** (long deceased, writings in the public domain, such as Marcus Aurelius, Seneca and Epictetus) are allowed only when clearly labelled *"An AI simulation inspired by their published writings"*, with real quotations cited and no invented biographical claims.
- No living people, and no recently deceased people whose likeness rights may still be protected.
- Mentor chats are short (5–10 turns) and always end by pointing back to the user's next concrete action.

### 5.5 AI coach (extends the existing Coach screen)
- Goal-aware: sees the active goal, WOOP, conversation map and recent sessions (with consent).
- Modes: plan (break down a goal), unblock (talk through an obstacle), debrief (after a real conversation), reflect (weekly).
- Keeps the existing guardrails: offers possibilities rather than conclusions, never diagnoses, never labels other people.

### 5.6 Working-style profile (replaces "psychotypes")
- A 10-item questionnaire based on Big Five research (a validated short form, licensed or public domain), mapped to **communication preferences**, not types:
  - Prefers directness vs diplomacy
  - Energised vs drained by new people
  - Plans ahead vs improvises
  - Reacts quickly vs needs processing time
- Used to tailor coaching tone, suggested phrasings and how hard the characters push back.
- Shown as sliders with plain-language descriptions, with "this is a preference, not a label" copy. Users can edit their results.
- No MBTI or Enneagram letters. No claims about other people's personalities.

### 5.7 What stays from the current prototype
- Practice Studio, scenario library, simulated engine and scoring (`src/screens/Studio.tsx`, `src/services/ai/`)
- Results feedback, rewrites and alternatives (`src/screens/Results.tsx`)
- Progress dashboard, now with a goals section (`src/screens/Progress.tsx`)
- Privacy controls, honest paywall, ember design system

### 5.8 What changes
- **Today** leads with the active goal's next action ("Rehearse: align with Marcus on promotion criteria · due Thu") instead of a generic daily challenge. The daily challenge stays as a secondary warm-up.
- **Onboarding** asks for one goal first (after the welcome), then runs the WOOP and working-style steps, then shows a generated conversation map as the "aha" moment, then plans.
- **Navigation:** Today · Goals · Practice · Progress · Profile. Explore moves inside Practice as "Library".
- **Streaks** are de-emphasised in favour of goal milestones.

---

## 6. Monetisation

| | Free | Premium ($14.99/mo, test $9.99–$24.99) | Elite ($39.99/mo, test) |
|---|---|---|---|
| Active goals | 1 | 3 | Unlimited |
| Conversation map | Up to 3 conversations | Full | Full, plus custom characters from your descriptions |
| Rehearsals | 3 text a day | Library + voice (fair use) | Higher voice limits, Expert difficulty |
| Goal board stickers | 3 generated a month | 30 a month | 100 a month |
| Mentors | The Coach only | All archetypes + historical voices | All |
| Feedback | Basic | Detailed with rewrites | Detailed + weekly coaching plan |

- Price is a hypothesis: the current $24.99 is above benchmarks (individual AI coaching plans commonly cost $8–20 a month). Run a price test before committing (section 9).
- Consider a **7-day trial behind a soft paywall after the conversation map is shown**, rather than pure freemium. Industry data suggests hard-paywall-plus-trial converts several times better than freemium.
- Keep the honest paywall principles: monthly price up front, two-tap cancellation, no countdowns.
- **B2B track (later):** "Goals for new managers" sold to HR and learning-and-development teams, using the leadership scenarios.

---

## 7. Responsible AI, legal and trust guardrails

| Risk | Guardrail |
|---|---|
| Impersonating real people | Archetypes only; public-domain historical figures with clear simulation labels and real citations; no living or recently deceased people |
| Generated images of real people | Block prompts naming real individuals; no face-likeness uploads in v1 |
| Pseudo-scientific profiling | Big Five-based preferences only; editable; no type labels; no inferences about other people |
| Positive-fantasy effect from vision boards | Every board item carries an obstacle and if-then plan (WOOP) |
| Coach overstepping into therapy | Existing "not therapy, no diagnosis" copy; crisis-language detection routes to appropriate resources; never labels other people |
| Sensitive data in goals and transcripts | Local-first in the prototype; in production, encryption at rest, per-goal delete, and training opt-in off by default |
| Over-claiming results | Scores remain "educational feedback"; no promises of outcomes |

---

## 8. Technical plan

### 8.1 Data model additions (`src/types.ts`)
```ts
type GoalStatus = 'active' | 'paused' | 'done' | 'archived';
interface Goal {
  id: string; title: string; outcome: string; why?: string;
  deadline?: string;            // local YYYY-MM-DD
  path: PathId;                 // maps to existing learning paths
  woop: { wish: string; outcome: string; obstacle: string; plan: string };
  conversations: ConversationStep[];
  boardId: string; status: GoalStatus; createdAt: number;
}
type StepStatus = 'planned' | 'rehearsed' | 'scheduled' | 'done';
interface ConversationStep {
  id: string; counterpart: { name?: string; role: string; style: string };
  objective: string; scenarioId?: string;   // library or custom scenario
  dueDate?: string; status: StepStatus;
  sessionIds: string[];                      // rehearsals (SessionRecord ids)
  realOutcome?: { result: 'well' | 'partly' | 'not-yet'; note?: string; date: string };
}
interface Sticker { id: string; kind: 'generated' | 'milestone' | 'text'; src?: string; prompt?: string;
  stepId?: string; x: number; y: number; w: number; rot: number }
interface Board { id: string; goalId?: string; stickers: Sticker[] }
interface WorkStyle { directness: number; sociability: number; planning: number; processing: number } // 0–100
interface Mentor { id: string; name: string; kind: 'archetype' | 'historical'; lens: string; sources?: string[] }
```
- `AppState` gains `goals`, `boards`, `workStyle?`, `mentorChats`. Bump the persisted `version` to 2 and migrate v1 state (existing sessions keep working).

### 8.2 Service seams (`src/services/`)
All new capabilities follow the existing pattern: an interface plus a mock for the prototype.
- `goals.planner`: `planGoal(goal, workStyle) → ConversationStep[]`. Mock: keyword templates per path.
- `images.stickers`: `generate(prompt, style) → { src }`. Mock: curated SVG sticker set chosen by keywords. Production: an image model behind our backend with a safety filter and background removal.
- `mentors.chat`: same shape as `ConversationEngine`, with persona and source quotes. Mock: scripted lines per archetype.
- `profile.workStyle`: score the questionnaire locally (deterministic, no AI needed).
- `notifications`: schedule the real-conversation reminders (stub in the prototype).

### 8.3 New and changed screens
| Screen | File | Notes |
|---|---|---|
| Goals list | `src/screens/Goals.tsx` | Active goals with progress rings; create button |
| Goal setup flow | `src/screens/GoalSetup.tsx` | Goal → WOOP → conversation map preview |
| Goal detail | `src/screens/GoalDetail.tsx` | Map, next action, outcome logging |
| Goal board | `src/screens/Board.tsx` | Pointer-driven drag/resize canvas; export to PNG via canvas |
| Mentors | `src/screens/Mentors.tsx` | Archetype picker and chat (reuses Studio chat UI) |
| Working style | `src/screens/WorkStyle.tsx` | 10-item questionnaire and sliders result |
| Today | `src/screens/Today.tsx` | Leads with next goal action |
| Onboarding | `src/screens/Onboarding.tsx` | Goal-first flow |
| Studio / Results | existing | Accept `goalId` and `stepId`; results offer "Schedule the real conversation" |

### 8.4 Production architecture (after validation)
- Backend proxy for LLM calls (role-play, planning, coach, mentors) with prompt templates per feature, safety classifiers, and per-tier rate limits.
- Image generation service with prompt filtering, background removal and an asset store.
- Speech-to-text and text-to-speech for voice rehearsal.
- Auth, cloud sync and end-to-end deletion; subscriptions through App Store, Google Play and Stripe for web.
- Analytics events (section 10) via a privacy-respecting pipeline.

---

## 9. Validation plan (before the full build)

Run in parallel over 4–6 weeks. Budget estimate: under $3k in ad spend plus founder time.

| # | Test | Method | Pass signal |
|---|---|---|---|
| 1 | Is the pain real? | 15–20 interviews: "Name a goal you're stuck on. What conversation are you avoiding?" | At least 60% name a specific avoided conversation without prompting |
| 2 | Which message wins? | Three landing pages, same ad spend: *Achieve your goals* vs *Rehearse the conversation blocking your goal* vs *Practise difficult conversations* | One page converts at least 2× the weakest |
| 3 | Willingness to pay | Fake-door paywall at $9.99 / $14.99 / $24.99 | At least 5% tap subscribe at the chosen price |
| 4 | Does the loop work? | Concierge beta with 20 users: real LLM behind the prototype, founders review plans manually | At least 50% rehearse two or more conversations; at least 30% log a real conversation within 14 days |
| 5 | Is the board a growth loop? | Measure exports and shares in the beta | At least 20% of beta users export a board |
| 6 | Is there a B2B buyer? | 5 conversations with HR or L&D leads about new-manager goals | At least 1 agrees to a paid or unpaid pilot |

**Kill or adjust criteria:** if test 1 fails, return to pure conversation practice. If test 4 shows rehearsals without real-world follow-through, invest in scheduling and accountability before building the board.

---

## 10. Success metrics

- **North star:** real conversations completed per active user per month (logged outcomes).
- **Activation:** goal created **and** first rehearsal completed within 24 hours of install.
- **Retention:** week-4 retention of goal-setters; share of goals with at least 2 logged conversations.
- **Monetisation:** trial start rate after the conversation map; trial-to-paid; month-2 renewal.
- **Quality:** self-reported "felt more prepared" (1–5) after each real conversation; feedback usefulness rating.
- **Guardrails:** reports of harmful or inaccurate coaching; deletion requests handled within SLA.

---

## 11. Roadmap

| Phase | Duration | Scope | Exit criteria |
|---|---|---|---|
| **0. Validate** | Weeks 1–6 | Section 9 tests; landing pages; interviews; concierge beta | Tests 1, 2 and 4 pass |
| **1. Prototype v2** | Weeks 3–8 (overlaps) | Goals, WOOP setup, conversation map, goal-aware Today, outcome logging, mock planner | Investor and user demo of the full loop |
| **2. Board and mentors** | Weeks 8–12 | Goal board with curated stickers, milestone stickers, export; 5 archetype mentors; working-style profile | Board export works on mobile; mentor chats end in a next action |
| **3. Real AI beta** | Weeks 12–20 | Backend, LLM role-play and planning, image generation, voice, auth and sync, subscriptions | 200 beta users; activation at least 40%; week-4 retention at least 25% |
| **4. Launch** | Weeks 20–26 | App Store and Google Play release, pricing from test 3, referral via board sharing | Paid conversion and renewal at or above benchmarks |
| **5. Teams** | After launch | New-manager programme for HR and L&D; admin dashboard; aggregate (never individual) insights | First 3 paying teams |

### Status in the prototype

Phases 1 and 2 are built in the prototype, with every AI part simulated:

- **Goals tab** replaces Explore; the scenario library now opens from Practice.
- **Goal setup:** goal, area, target date, WOOP, if-then plan, then an editable conversation map from the mock planner (`src/services/goals/planner.ts`). Onboarding offers an optional goal.
- **Goal screen:** next action that follows each step's status (rehearse → schedule → log), conversation map with reorder and remove, WOOP editing, working-style tip, pause, complete and delete.
- **Rehearsal link:** sessions started from a goal step are recorded against it; results offer "Schedule it" and "Back to goal".
- **Goal board:** draggable stickers (keyboard arrows too), rotate and resize, tap to flip for the obstacle and plan; simulated sticker generation that refuses real people; milestone stickers light up when the real conversation is logged; PNG export.
- **Mentors:** five archetypes plus three historical voices (Marcus Aurelius, Seneca, Epictetus) with paraphrased, cited ideas; eight-message limit; each reply ends in a next action.
- **Working style:** eight questions on four preference sliders, labelled as preferences rather than a type.
- **Limits by plan:** goals 1 / 3 / unlimited; conversations per goal 3 / all / all; stickers 3 / 30 / 100 a month; mentors Coach only / archetypes / plus historical voices.

---

## 12. Risks and open questions

| Risk | Likelihood | Mitigation |
|---|---|---|
| Users set goals but never log real conversations | Medium | Scheduling with reminders; debrief prompt; milestone stickers only colour on real outcomes |
| Image generation costs exceed revenue on low tiers | Medium | Monthly sticker caps; curated sticker packs as fallback; cache popular styles |
| LLM role-play quality varies | Medium | Scenario-specific prompts; evaluation set of transcripts; keep the deterministic analyzer as a second signal |
| Feature creep into generic productivity | High | Every feature must connect to a conversation; review against section 2 |
| Legal exposure from personas | Low (with guardrails) | Archetype-first policy; legal review before adding any historical figure |

Open questions:
1. Should goals be shareable with an accountability partner in v1, or later?
2. Do we keep Explore as a top-level tab for users without an active goal?
3. Which Big Five short form do we license or adopt, and does it need translation for later markets?
4. Web first, or native mobile first, for the real-AI beta?

---

## 13. Immediate next steps

1. Write the interview script and recruit 20 participants (this week).
2. Build the three landing pages and set up the price fake-door (this week).
3. Implement Phase 1 in the prototype: `Goal` types and state migration, goal setup flow with WOOP, mock conversation planner, goal-aware Today, outcome logging.
4. Draft mentor archetype scripts and the guardrail copy; get a legal review of the persona policy.
5. Push this repository to GitHub so work can be shared and reviewed.
