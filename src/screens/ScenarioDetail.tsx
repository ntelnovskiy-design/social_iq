import { useState } from 'react';
import { Briefcase, Clock, Headphones, Keyboard, Lightbulb, Lock, Mic, Target } from 'lucide-react';
import { Portrait } from '../components/Portrait';
import { voice } from '../services';
import { scenarioById, DIFFICULTIES } from '../data/scenarios';
import { charById } from '../data/characters';
import { pathById, SKILLS } from '../data/paths';
import { Avatar } from '../components/Avatar';
import { Header, SimBadge, Toggle, TierTag } from '../components/ui';
import { useNav } from '../state/nav';
import { canAccess, sessionsLeftToday, useStore, extraScenarios, stepForScenario } from '../state/store';
import type { Difficulty, Tier } from '../types';
import { cx } from '../lib/util';
import { dailyChallenge } from '../lib/recommend';

export const DIFF_TIER: Record<Difficulty, Tier> = { Beginner: 'free', Intermediate: 'free', Advanced: 'premium', Expert: 'elite' };
const DIFF_NOTE: Record<Difficulty, string> = {
  Beginner: 'The character is cooperative and gives you room.',
  Intermediate: 'One extra round of pushback. You need a clear position.',
  Advanced: 'More resistance and a higher bar for a good outcome.',
  Expert: 'Two rounds of pushback. Only a balanced, specific approach resolves it.',
};

export function ScenarioDetail({ id, goalId, stepId }: { id: string; goalId?: string; stepId?: string }) {
  const { state, dispatch } = useStore();
  const { back, open } = useNav();
  const sc = scenarioById(id, extraScenarios(state))!;
  const ch = charById(sc.characterId);
  const path = pathById(sc.path);
  const [difficulty, setDifficulty] = useState<Difficulty>(sc.custom ? 'Intermediate' : DIFFICULTIES.indexOf(state.profile.difficulty) > DIFFICULTIES.indexOf(sc.difficulty) ? state.profile.difficulty : sc.difficulty);
  const attempts = state.sessions.filter((s) => s.scenarioId === sc.id).sort((a, b) => b.ts - a.ts);
  const isDaily = dailyChallenge(state).id === sc.id;
  // Opened from a goal, or a library scenario that is also a step of an active goal.
  const auto = goalId ? undefined : stepForScenario(state, id);
  const link = goalId ? state.goals.find((g) => g.id === goalId) : auto?.goal;
  const linkStep = goalId ? link?.steps.find((x) => x.id === stepId) : auto?.step;
  // Steps of your own goal are always open: the goal limit is the paywall there.
  const scLocked = !linkStep && !canAccess(sc.tier, state.tier) && !(sc.custom && state.customScenarios.length <= 1);
  const diffLocked = !canAccess(DIFF_TIER[difficulty], state.tier);
  
  const left = sessionsLeftToday(state);
  const limitHit = state.tier === 'free' && left === 0 && !isDaily;

  function start(mode: 'text' | 'voice') {
    if (scLocked) return open({ kind: 'paywall', reason: `“${sc.title}” is part of the ${sc.tier === 'elite' ? 'Elite' : 'Premium'} library.` });
    if (diffLocked) return open({ kind: 'paywall', reason: `${difficulty} difficulty is included with ${DIFF_TIER[difficulty] === 'elite' ? 'Elite' : 'Premium'}.` });
    if (mode === 'voice' && state.tier === 'free') return open({ kind: 'paywall', reason: 'Voice practice is included with Premium and Elite.' });
    if (limitHit) return open({ kind: 'paywall', reason: 'You’ve used today’s three free simulations. Your daily challenge is still available, and the count resets tomorrow.' });
    open({ kind: 'studio', id: sc.id, difficulty, mode, goalId: linkStep ? link?.id : undefined, stepId: linkStep?.id });
  }

  const blocked = scLocked || diffLocked || limitHit;
  return (
    <div className="flex h-full flex-col bg-ivory">
      <div className="flex-1 overflow-y-auto pb-6">
        <div className="relative">
          <Portrait ch={ch} className="absolute inset-x-0 top-0 h-[400px]" />
          <Header clear onBack={back} title="Practice" right={<SimBadge>Simulated</SimBadge>} />
          <div className="relative z-10 px-5 pt-[170px]">
            <div className="flex flex-wrap items-center gap-2 text-[14px] font-semibold text-plum">
              Scenario{isDaily && <span className="rounded-full bg-plum/15 px-2.5 py-0.5 text-[12px] font-medium">Today’s challenge</span>}{sc.tier !== 'free' && !canAccess(sc.tier, state.tier) && <TierTag tier={sc.tier as 'premium' | 'elite'} />}
            </div>
            <h1 className="mt-1 font-display text-[38px] leading-[1.0] text-ink">{sc.title}</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{sc.situation}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {[{ I: Target, t: sc.custom ? 'Your situation' : sc.skill }, { I: Briefcase, t: path.short }, { I: Clock, t: `${sc.minutes} min` }].map(({ I, t }) => (
                <span key={t} className="glass inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 px-3 text-[13px] text-ink"><I size={14} className="text-plum" aria-hidden />{t}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="px-5">
          {link && linkStep && (
            <div className="mt-6 rounded-[20px] bg-cta/10 p-4 ring-1 ring-cta/20">
              <div className="text-[12px] font-medium text-plum">Part of your goal · step {link.steps.indexOf(linkStep) + 1} of {link.steps.length}</div>
              <div className="mt-0.5 text-[15px] font-medium text-ink">{link.title}</div>
              <p className="mt-1 text-[13px] text-ink-mute">Rehearse here, then have the real conversation and log how it went.</p>
            </div>
          )}
          <div className="glass mt-6 flex items-center gap-4 rounded-[24px] border border-white/10 p-4">
            <Avatar spec={ch.avatar} size={64} ring />
            <div className="flex-1">
              <div className="text-[17px] font-semibold text-ink">{ch.name}</div>
              <div className="text-[13px] text-ink-mute">{ch.role}</div>
              <div className="mt-2 inline-block rounded-full bg-plum/15 px-2.5 py-0.5 text-[12px] font-medium text-plum">{ch.style}</div>
            </div>
          </div>
          <p className="mt-3 text-[14px] italic leading-relaxed text-ink-mute">{ch.styleNote}</p>

          <div className="mt-6 flex gap-3 rounded-[20px] bg-plum/10 p-4 ring-1 ring-plum/25">
            <Target size={20} className="mt-0.5 shrink-0 text-plum" aria-hidden />
            <div><div className="text-[13px] font-medium text-plum">Your objective</div><p className="mt-0.5 text-[15px] leading-relaxed text-ink">{sc.objective}</p></div>
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">{sc.focus.map((f) => <span key={f} className="rounded-full border border-line px-3 py-1 text-[13px] text-ink-soft">Builds {SKILLS.find((s) => s.key === f)!.label.toLowerCase()}</span>)}</div>

          <h2 className="mt-7 text-[13px] font-medium text-ink-mute">Difficulty</h2>
          <div className="mt-2 grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Difficulty">
            {DIFFICULTIES.map((d) => {
              const lock = !canAccess(DIFF_TIER[d], state.tier);
              return (
                <button key={d} role="radio" aria-checked={difficulty === d} onClick={() => setDifficulty(d)} className={cx('relative flex h-12 items-center justify-center rounded-2xl text-[13px] transition', difficulty === d ? 'bg-plum text-ivory-50' : 'bg-ivory-50 text-ink-soft hover:bg-ivory-200')}>
                  {d}{lock && <Lock size={10} className="absolute right-1.5 top-1.5 opacity-60" aria-label="Locked" />}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[13px] text-ink-mute">{DIFF_NOTE[difficulty]}</p>

          <h2 className="mt-6 text-[13px] font-medium text-ink-mute">Coaching</h2>
          <div className="mt-2 rounded-2xl bg-ivory-50 px-4">
            <Toggle id="sd-hints" checked={state.profile.hints} onChange={(v) => dispatch({ type: 'profile', patch: { hints: v } })} label="Coaching hints" desc="A quiet tip before each reply. Turn off for a realistic run." />
          </div>

          {attempts.length > 0 && (
            <>
              <h2 className="mt-6 text-[13px] font-medium text-ink-mute">Your attempts</h2>
              <div className="mt-2 flex gap-2 overflow-x-auto no-scrollbar">
                {attempts.slice(0, 6).map((a) => (
                  <div key={a.id} className="shrink-0 rounded-2xl bg-ivory-50 px-4 py-3 text-center">
                    <div className="font-display text-[26px] leading-none text-ink tnum">{a.overall}</div>
                    <div className="mt-1 text-[12px] text-ink-mute">{new Date(a.ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {a.difficulty.slice(0, 3)}</div>
                  </div>
                ))}
              </div>
            </>
          )}
          <p className="mt-6 flex gap-2 text-[13px] text-ink-faint"><Lightbulb size={14} className="mt-0.5 shrink-0" aria-hidden /> {ch.name.split(' ')[0]} is a simulated character. Responses come from a scripted model that adapts to your tone, not a live AI.</p>
        </div>
      </div>
      <div className="border-t border-white/5 bg-ivory-100/90 px-5 py-4 backdrop-blur">
        {state.tier === 'free' && !isDaily && <p className="mb-2 text-center text-[13px] text-ink-mute tnum">{left} of 3 free simulations left today</p>}
        <div className="flex items-center justify-center gap-8">
          <button onClick={() => start('text')} aria-label="Start by typing" className="glass grid h-14 w-14 place-items-center rounded-full border border-white/10 text-ink hover:border-plum-300"><Keyboard size={22} /></button>
          <button onClick={() => start('voice')} aria-label={state.tier === 'free' ? 'Start by voice (Premium)' : 'Start by voice'} className="relative grid h-[88px] w-[88px] place-items-center rounded-full text-ivory" style={{ background: 'radial-gradient(circle at 50% 35%, #FFC04D, #F07A00 70%)', boxShadow: '0 0 0 4px rgba(255,170,60,.25), 0 0 40px 6px rgba(255,130,20,.55)' }}>
            <Mic size={34} />{blocked || state.tier === 'free' ? <Lock size={13} className="absolute right-4 top-4" /> : null}
          </button>
          <button onClick={() => voice.speak(`${sc.situation} Your objective: ${sc.objective}`)} aria-label="Listen to the scenario" className="glass grid h-14 w-14 place-items-center rounded-full border border-white/10 text-ink hover:border-plum-300"><Headphones size={22} /></button>
        </div>
        <p className="mt-3 text-center text-[13px] text-ink-mute">{blocked ? 'Unlock to start this conversation' : 'Tap the mic to speak, or the keyboard to type'}</p>
      </div>
    </div>
  );
}
