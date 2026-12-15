import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, ChevronLeft, Loader2 } from 'lucide-react';
import { CHALLENGES, CONFIDENCE_ITEMS, PATHS, pathById } from '../data/paths';
import type { Difficulty, PathId, Profile } from '../types';
import { Button, Chip, IconButton } from '../components/ui';
import { HeroArt } from '../components/HeroArt';
import { PlanPicker } from './Paywall';
import { useStore } from '../state/store';
import { SCENARIOS } from '../data/scenarios';
import { charById } from '../data/characters';
import { Avatar } from '../components/Avatar';
import { addDays, cx, localDate, uid } from '../lib/util';
import { detectPath, planGoal } from '../services/goals/planner';
import { milestoneStickers } from './GoalSetup';
import type { ConversationStep } from '../types';

const GOAL_EXAMPLES = ['Get promoted to senior by June', 'Protect my weekends from work', 'Land my first three clients', 'Feel more at ease meeting new people'];

const SCALE = ['I avoid it', 'Uneasy', 'It depends', 'Fairly at ease', 'Completely at ease'];

export function Onboarding() {
  const { dispatch } = useStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [goals, setGoals] = useState<PathId[]>([]);
  const [challenges, setChallenges] = useState<string[]>([]);
  const [conf, setConf] = useState<Record<string, number>>({ no: 3, feedback: 3, strangers: 3, feelings: 3 });
  const [minutes, setMinutes] = useState<5 | 10 | 15>(5);
  const [building, setBuilding] = useState(false);
  const [goalText, setGoalText] = useState('');
  const goalPlan = useMemo(() => (goalText.trim().length > 3 ? planGoal({ title: goalText.trim(), path: detectPath(goalText) }) : null), [goalText]);

  const avgConf = Object.values(conf).reduce((a, b) => a + b, 0) / 4;
  const difficulty: Difficulty = avgConf >= 4 ? 'Intermediate' : 'Beginner';
  const profile: Partial<Profile> = { name: name.trim() || 'there', goals: goals.length ? goals : ['boundaries', 'career'], challenges, confidence: conf, sessionLength: minutes, difficulty };

  useEffect(() => {
    if (step !== 6) return;
    setBuilding(true);
    const t = setTimeout(() => setBuilding(false), 1800);
    return () => clearTimeout(t);
  }, [step]);

  const next = () => setStep((s) => s + 1);
  const finish = () => {
    dispatch({ type: 'onboard', profile });
    if (goalPlan) {
      const t = goalText.trim();
      dispatch({ type: 'addGoal', goal: { id: uid(), title: t, path: goalPlan.path, status: 'active', createdAt: Date.now(), deadline: localDate(addDays(new Date(), 42)), steps: goalPlan.steps, woop: { wish: t, outcome: '', obstacle: '', plan: '' }, stickers: milestoneStickers(goalPlan.steps) } });
    }
  };
  const toggle = <T,>(list: T[], v: T, max = 99) => (list.includes(v) ? list.filter((x) => x !== v) : list.length >= max ? list : [...list, v]);

  if (step === 0) {
    return (
      <div className="flex h-full flex-col bg-[#210C06] text-ink">
        <HeroArt className="min-h-0 flex-[1.15]" />
        <div className="flex flex-col px-6 pb-8 pt-6">
          <div className="text-[14px] font-semibold text-plum">Social IQ</div>
          <h1 className="mt-2 font-display text-[44px] leading-[1.0]">Master every conversation.</h1>
          <p className="mt-3 max-w-[340px] text-[16px] leading-relaxed text-ink-soft">Rehearse the talks that matter (the raise, the no, the hard feedback) with realistic characters, then get coaching on exactly what to say differently.</p>
          <Button size="lg" className="mt-7 w-full" onClick={next}>Begin <ArrowRight size={18} /></Button>
          <p className="mt-3 text-center text-[13px] text-ink-mute">About two minutes to personalise your plan</p>
        </div>
      </div>
    );
  }

  const total = 7;
  return (
    <div className="flex h-full flex-col bg-ivory">
      <div className="flex items-center gap-2 px-2 pt-2">
        <IconButton label="Back" onClick={() => setStep((s) => s - 1)}><ChevronLeft size={22} /></IconButton>
        <div className="flex flex-1 gap-1.5 pr-4" aria-label={`Step ${step} of ${total}`}>
          {Array.from({ length: total }, (_, i) => <div key={i} className={cx('h-1 flex-1 rounded-full transition', i < step ? 'bg-plum' : 'bg-line')} />)}
        </div>
      </div>
      <div key={step} className="flex-1 animate-rise overflow-y-auto px-6 pb-6 pt-4">
        {step === 1 && (
          <>
            <h1 className="font-display text-[38px] leading-[1.05] text-ink">First, what should we call you?</h1>
            <p className="mt-2 text-[15px] text-ink-mute">Characters and your coach will use this name.</p>
            <label htmlFor="ob-name" className="mt-8 block text-[13px] font-medium text-ink-mute">First name</label>
            <input id="ob-name" autoFocus value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && name.trim() && next()} placeholder="Alex" className="mt-2 h-14 w-full rounded-2xl border border-line bg-ivory-50 px-4 text-[18px] text-ink outline-none transition placeholder:text-ink-faint focus:border-plum" maxLength={24} />
          </>
        )}
        {step === 2 && (
          <>
            <h1 className="font-display text-[38px] leading-[1.05] text-ink">What would you like to get better at?</h1>
            <p className="mt-2 text-[15px] text-ink-mute">Choose up to three. You can change these anytime.</p>
            <div className="mt-6 space-y-2.5">
              {PATHS.map((p) => {
                const on = goals.includes(p.id);
                return (
                  <button key={p.id} aria-pressed={on} onClick={() => setGoals((g) => toggle(g, p.id, 3))} className={cx('flex w-full items-center gap-4 rounded-2xl border-2 p-4 text-left transition', on ? 'border-plum bg-ivory-50' : 'border-transparent bg-ivory-50/70 hover:border-line')}>
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full font-display text-[20px]" style={{ background: p.tone, color: p.ink }}>{p.name[0]}</span>
                    <span className="flex-1"><span className="block text-[16px] font-medium text-ink">{p.name}</span><span className="block text-[13px] text-ink-mute">{p.blurb}</span></span>
                    <span className={cx('grid h-6 w-6 place-items-center rounded-full border transition', on ? 'border-plum bg-plum text-white' : 'border-line')}>{on && <Check size={14} />}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <h1 className="font-display text-[38px] leading-[1.05] text-ink">Which of these sound familiar?</h1>
            <p className="mt-2 text-[15px] text-ink-mute">Be honest. This only shapes your practice plan, and nobody else sees it.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {CHALLENGES.map((c) => <Chip key={c} active={challenges.includes(c)} onClick={() => setChallenges((x) => toggle(x, c))} className="!h-auto min-h-[44px] py-2 text-left">{c}</Chip>)}
            </div>
          </>
        )}
        {step === 4 && (
          <>
            <h1 className="font-display text-[38px] leading-[1.05] text-ink">How comfortable do you feel today?</h1>
            <p className="mt-2 text-[15px] text-ink-mute">A quick self-check, so the first scenarios start at the right level.</p>
            <div className="mt-6 space-y-6">
              {CONFIDENCE_ITEMS.map((it) => (
                <div key={it.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <label htmlFor={`conf-${it.id}`} className="text-[15px] font-medium text-ink">{it.label}</label>
                    <span className="shrink-0 text-[13px] text-plum">{SCALE[conf[it.id] - 1]}</span>
                  </div>
                  <input id={`conf-${it.id}`} type="range" min={1} max={5} step={1} value={conf[it.id]} onChange={(e) => setConf((c) => ({ ...c, [it.id]: Number(e.target.value) }))} className="mt-3 h-11 w-full accent-plum" aria-valuetext={SCALE[conf[it.id] - 1]} />
                </div>
              ))}
            </div>
          </>
        )}
        {step === 5 && (
          <>
            <h1 className="font-display text-[38px] leading-[1.05] text-ink">Is there a goal you’re working toward?</h1>
            <p className="mt-2 text-[15px] text-ink-mute">Most goals depend on a few conversations. Name one and we’ll map them for you. Optional.</p>
            <label htmlFor="ob-goal" className="mt-6 block text-[13px] font-medium text-ink-mute">Your goal</label>
            <textarea id="ob-goal" rows={2} value={goalText} onChange={(e) => setGoalText(e.target.value)} placeholder="e.g. Get promoted to senior by June" maxLength={80} className="mt-2 w-full resize-none rounded-2xl border border-line bg-ivory-50 p-4 text-[17px] text-ink outline-none placeholder:text-ink-faint focus:border-plum" />
            <div className="mt-3 flex flex-wrap gap-2">{GOAL_EXAMPLES.map((g) => <Chip key={g} active={goalText === g} onClick={() => setGoalText(g)} className="!h-9 text-[13px]">{g}</Chip>)}</div>
          </>
        )}
        {step === 6 && (building ? (
          <div className="grid h-full place-items-center text-center">
            <div>
              <Loader2 size={32} className="mx-auto animate-spin text-plum" />
              <p className="mt-4 font-display text-[28px] text-ink">Shaping your plan…</p>
              <p className="mt-1 text-[14px] text-ink-mute">Matching scenarios to your goals and comfort level</p>
            </div>
          </div>
        ) : (
          <PlanSummary name={profile.name!} goals={profile.goals!} difficulty={difficulty} minutes={minutes} setMinutes={setMinutes} challenges={challenges} goalPlan={goalPlan} goalTitle={goalText.trim()} />
        ))}
        {step === 7 && (
          <>
            <h1 className="font-display text-[38px] leading-[1.05] text-ink">Choose how you’d like to train</h1>
            <p className="mb-5 mt-2 text-[15px] text-ink-mute">Start free and upgrade later. Your plan works on every tier.</p>
            <PlanPicker onDone={finish} />
          </>
        )}
      </div>
      {step >= 1 && step <= 6 && !(step === 6 && building) && (
        <div className="border-t border-white/5 bg-ivory-100/90 px-6 py-4 backdrop-blur">
          <Button size="lg" className="w-full" onClick={next} disabled={(step === 1 && !name.trim()) || (step === 2 && goals.length === 0)}>
            {step === 6 ? 'Continue' : step === 5 && !goalText.trim() ? 'Skip for now' : 'Next'} <ArrowRight size={18} />
          </Button>
        </div>
      )}
    </div>
  );
}

function PlanSummary({ name, goals, difficulty, minutes, setMinutes, challenges, goalPlan, goalTitle }: { name: string; goals: PathId[]; difficulty: Difficulty; minutes: 5 | 10 | 15; setMinutes: (m: 5 | 10 | 15) => void; challenges: string[]; goalPlan: { steps: ConversationStep[] } | null; goalTitle: string }) {
  const first = SCENARIOS.filter((s) => goals.includes(s.path) && s.difficulty === 'Beginner').concat(SCENARIOS.filter((s) => goals.includes(s.path) && s.difficulty === 'Intermediate')).slice(0, 3);
  return (
    <div>
      <h1 className="font-display text-[38px] leading-[1.05] text-ink">{name}, here’s your plan.</h1>
      <p className="mt-2 text-[15px] text-ink-mute">Four weeks, built around {goals.map((g) => pathById(g).short.toLowerCase()).join(' and ')}. Starting at <span className="text-plum">{difficulty}</span>, and the characters get tougher as you improve.</p>
      <div className="mt-6 grid grid-cols-4 gap-2">
        {['Foundations', 'Under pressure', 'Pushback', 'Real stakes'].map((w, i) => (
          <div key={w} className={cx('rounded-2xl p-3', i === 0 ? 'amber-card text-ivory' : 'bg-ivory-50 text-ink')}>
            <div className={cx('text-[12px]', i === 0 ? 'text-ivory/70' : 'text-ink-mute')}>Week {i + 1}</div>
            <div className="mt-1 text-[13px] font-medium leading-tight">{w}</div>
          </div>
        ))}
      </div>
      {goalPlan && (
        <div className="mt-6 rounded-[22px] bg-cta/10 p-4 ring-1 ring-cta/20">
          <div className="text-[12px] font-medium text-plum">Your goal</div>
          <div className="text-[16px] font-semibold text-ink">{goalTitle}</div>
          <ol className="mt-2 space-y-1.5">{goalPlan.steps.map((s, i) => <li key={s.id} className="flex gap-2 text-[14px] text-ink-soft"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-plum text-[11px] font-semibold text-ivory">{i + 1}</span>{s.title}</li>)}</ol>
          <p className="mt-2 text-[12px] text-ink-mute">The conversations this goal runs through. You’ll rehearse each one, then have it for real.</p>
        </div>
      )}
      <h2 className="mt-7 text-[13px] font-medium text-ink-mute">Your first sessions</h2>
      <div className="mt-2 divide-y divide-line">
        {first.map((s) => (
          <div key={s.id} className="flex items-center gap-3 py-3">
            <Avatar spec={charById(s.characterId).avatar} size={40} />
            <div className="flex-1"><div className="text-[15px] font-medium text-ink">{s.title}</div><div className="text-[13px] text-ink-mute">{s.skill} · {s.minutes} min</div></div>
          </div>
        ))}
      </div>
      {challenges.length > 0 && <p className="mt-4 rounded-2xl bg-sage-50 p-4 text-[14px] text-sage-700">We’ll pay special attention to: {challenges.slice(0, 2).map((c) => c.toLowerCase()).join('; ')}.</p>}
      <h2 className="mt-7 text-[13px] font-medium text-ink-mute">Daily practice time</h2>
      <div className="mt-2 flex gap-2">
        {([5, 10, 15] as const).map((m) => <Chip key={m} active={minutes === m} onClick={() => setMinutes(m)} className="flex-1">{m} min</Chip>)}
      </div>
    </div>
  );
}
