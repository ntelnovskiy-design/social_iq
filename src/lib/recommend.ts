import type { AppState, Scenario, SkillKey } from '../types';
import { SCENARIOS } from '../data/scenarios';
import { canAccess, skillProfile } from '../state/store';
import { addDays, dayOfYear, localDate } from './util';

const RANK = { Beginner: 0, Intermediate: 1, Advanced: 2, Expert: 3 } as const;

export function weakestSkill(s: AppState): SkillKey {
  const p = skillProfile(s);
  return (Object.keys(p) as SkillKey[]).sort((a, b) => p[a] - p[b])[0];
}

export function recommendations(s: AppState, n = 4): Scenario[] {
  const weak = weakestSkill(s);
  const done = new Set(s.sessions.map((x) => x.scenarioId));
  return [...SCENARIOS]
    .map((sc) => ({ sc, score: (s.profile.goals.includes(sc.path) ? 4 : 0) + (sc.focus.includes(weak) ? 3 : 0) + (done.has(sc.id) ? -3 : 0) + (canAccess(sc.tier, s.tier) ? 1 : 0) - RANK[sc.difficulty] * 0.6 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((x) => x.sc);
}

/** One five-minute challenge per day, stable for the whole day. */
export function dailyChallenge(s: AppState): Scenario {
  const pool = SCENARIOS.filter((sc) => sc.minutes <= 6 && (s.tier === 'free' ? sc.tier === 'free' : canAccess(sc.tier, s.tier)));
  const preferred = pool.filter((sc) => s.profile.goals.includes(sc.path));
  const list = preferred.length >= 2 ? preferred : pool;
  return list[dayOfYear() % list.length];
}

/** A personalised Monday–Friday plan that climbs in difficulty through the week. */
export function weeklyPlan(s: AppState) {
  const goals = s.profile.goals.length ? s.profile.goals : ['boundaries', 'career', 'confidence'];
  const byGoal = SCENARIOS.filter((sc) => goals.includes(sc.path)).sort((a, b) => RANK[a.difficulty] - RANK[b.difficulty]);
  const list = (byGoal.length >= 5 ? byGoal : [...byGoal, ...SCENARIOS.filter((x) => !byGoal.includes(x))]).slice(0, 5);
  const today = new Date();
  const monday = addDays(today, -((today.getDay() + 6) % 7));
  return list.map((sc, i) => {
    const d = addDays(monday, i);
    const key = localDate(d);
    const weekStart = localDate(monday);
    const done = s.sessions.some((x) => x.scenarioId === sc.id && x.date >= weekStart);
    return { sc, day: d.toLocaleDateString('en-US', { weekday: 'short' }), key, done, isToday: key === localDate(today) };
  });
}
