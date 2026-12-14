import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { AppState, Profile, Scenario, SessionRecord, Tier, Scores, SkillKey } from '../types';
import { addDays, avg, localDate, parseLocal, uid } from '../lib/util';
import { SCENARIOS } from '../data/scenarios';
import { TIER_RANK, FREE_DAILY_SESSIONS } from '../data/plans';

const KEY = 'socialiq.v1';

const defaultProfile: Profile = {
  name: '', goals: [], challenges: [], confidence: { no: 3, feedback: 3, strangers: 3, feelings: 3 },
  sessionLength: 5, mode: 'text', hints: true, difficulty: 'Beginner',
  reminders: true, reminderTime: '08:30', weeklyInsights: true, newScenarios: true,
};

/** A believable two-week history so the dashboards demo well. Marked `sample` and removable. */
function sampleHistory(): SessionRecord[] {
  const plan: [number, string, number][] = [[13, 'networking-open', 54], [12, 'dishes', 58], [10, 'weekend-favor', 57], [9, 'unfair-meeting', 61], [7, 'small-talk', 64], [6, 'five-oclock', 63], [4, 'weekend-favor', 69], [3, 'reply-all', 66], [1, 'unfair-meeting', 72]];
  const today = new Date();
  return plan.map(([ago, id, base], i) => {
    const s = SCENARIOS.find((x) => x.id === id)!;
    const d = addDays(today, -ago);
    const j = (n: number) => Math.round(base + n + ((i * 7) % 5) - 2);
    const scores: Scores = { assertiveness: j(-4), clarity: j(4), empathy: j(6), regulation: j(1), effectiveness: j(0) };
    return { id: uid(), scenarioId: id, title: s.title, path: s.path, date: localDate(d), ts: +d, difficulty: i > 5 ? 'Intermediate' : 'Beginner', minutes: s.minutes, scores, overall: Math.round(avg(Object.values(scores))), outcome: base > 62 ? 'resolved' : 'partial', sample: true };
  });
}

const initial: AppState = {
  version: 1, onboarded: false, profile: defaultProfile, tier: 'free', sessions: [],
  privacy: { saveTranscripts: true, shareForResearch: false }, usage: { date: localDate(), count: 0 }, customScenarios: [],
};

type Action =
  | { type: 'onboard'; profile: Partial<Profile> }
  | { type: 'profile'; patch: Partial<Profile> }
  | { type: 'tier'; tier: Tier; renewsOn?: string }
  | { type: 'cancel'; value: boolean }
  | { type: 'record'; session: SessionRecord }
  | { type: 'delete'; id: string }
  | { type: 'clearTranscripts' }
  | { type: 'clearHistory' }
  | { type: 'clearSample' }
  | { type: 'privacy'; patch: Partial<AppState['privacy']> }
  | { type: 'custom'; scenario: Scenario }
  | { type: 'reset' };

function reducer(s: AppState, a: Action): AppState {
  switch (a.type) {
    case 'onboard': return { ...s, onboarded: true, profile: { ...s.profile, ...a.profile }, sessions: s.sessions.length ? s.sessions : sampleHistory() };
    case 'profile': return { ...s, profile: { ...s.profile, ...a.patch } };
    case 'tier': return { ...s, tier: a.tier, renewsOn: a.renewsOn, cancelAtPeriodEnd: false };
    case 'cancel': return { ...s, cancelAtPeriodEnd: a.value };
    case 'record': {
      const today = localDate();
      const usage = s.usage.date === today ? { date: today, count: s.usage.count + 1 } : { date: today, count: 1 };
      const session = s.privacy.saveTranscripts ? a.session : { ...a.session, transcript: undefined };
      return { ...s, usage, sessions: [...s.sessions, session] };
    }
    case 'delete': return { ...s, sessions: s.sessions.filter((x) => x.id !== a.id) };
    case 'clearTranscripts': return { ...s, sessions: s.sessions.map((x) => ({ ...x, transcript: undefined })) };
    case 'clearHistory': return { ...s, sessions: [], customScenarios: [] };
    case 'clearSample': return { ...s, sessions: s.sessions.filter((x) => !x.sample) };
    case 'privacy': return { ...s, privacy: { ...s.privacy, ...a.patch } };
    case 'custom': return { ...s, customScenarios: [a.scenario, ...s.customScenarios.filter((c) => c.id !== a.scenario.id)].slice(0, 12) };
    case 'reset': return initial;
  }
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initial;
    const parsed = JSON.parse(raw) as AppState;
    return { ...initial, ...parsed, profile: { ...defaultProfile, ...parsed.profile }, privacy: { ...initial.privacy, ...parsed.privacy } };
  } catch {
    return initial;
  }
}

interface Store { state: AppState; dispatch: (a: Action) => void }
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage unavailable: state lives in memory */ }
  }, [state]);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}

// ───────── Derived selectors ─────────

export const canAccess = (scenarioTier: Tier, userTier: Tier) => TIER_RANK[userTier] >= TIER_RANK[scenarioTier];

export function sessionsLeftToday(s: AppState) {
  if (s.tier !== 'free') return Infinity;
  const used = s.usage.date === localDate() ? s.usage.count : 0;
  return Math.max(0, FREE_DAILY_SESSIONS - used);
}

export function streak(sessions: SessionRecord[]) {
  const days = new Set(sessions.map((x) => x.date));
  let d = new Date();
  if (!days.has(localDate(d))) d = addDays(d, -1);
  let n = 0;
  while (days.has(localDate(d))) { n++; d = addDays(d, -1); }
  return n;
}

export function weekDays(sessions: SessionRecord[]) {
  const today = new Date();
  const monday = addDays(today, -((today.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(monday, i);
    const key = localDate(d);
    const list = sessions.filter((x) => x.date === key);
    return { key, label: d.toLocaleDateString('en-US', { weekday: 'narrow' }), long: d.toLocaleDateString('en-US', { weekday: 'short' }), minutes: list.reduce((a, b) => a + b.minutes, 0), count: list.length, isToday: key === localDate(today), future: d > today };
  });
}

const SK: SkillKey[] = ['assertiveness', 'clarity', 'empathy', 'regulation', 'effectiveness'];

/** Current skill profile: recent session average, or a self-assessed baseline before any practice. */
export function skillProfile(s: AppState): Scores {
  const recent = [...s.sessions].sort((a, b) => a.ts - b.ts).slice(-6);
  if (!recent.length) {
    const c = s.profile.confidence;
    const base = (n: number) => Math.round(35 + n * 8);
    return { assertiveness: base(c.no), clarity: base((c.feedback + c.no) / 2), empathy: base(c.feelings), regulation: base(c.feedback), effectiveness: base(avg(Object.values(c))) };
  }
  return Object.fromEntries(SK.map((k) => [k, Math.round(avg(recent.map((r) => r.scores[k])))])) as Scores;
}

export function firstSkills(s: AppState): Scores | null {
  const first = [...s.sessions].sort((a, b) => a.ts - b.ts).slice(0, 3);
  if (!first.length) return null;
  return Object.fromEntries(SK.map((k) => [k, Math.round(avg(first.map((r) => r.scores[k])))])) as Scores;
}

export const socialIQ = (sc: Scores) => Math.round(avg(Object.values(sc)));
export const daysSince = (date: string) => Math.round((+parseLocal(localDate()) - +parseLocal(date)) / 864e5);
