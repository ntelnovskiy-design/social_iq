import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, ChevronLeft, Loader2, Lock, Trash2 } from 'lucide-react';
import { Button, Chip, IconButton, SimBadge } from '../components/ui';
import { PATHS } from '../data/paths';
import { STEP_LIMIT } from '../data/plans';
import { detectPath, planGoal, styleTip } from '../services/goals/planner';
import type { ConversationStep, Goal, PathId, Sticker } from '../types';
import { useStore } from '../state/store';
import { useNav } from '../state/nav';
import { addDays, cx, localDate, uid } from '../lib/util';
import { charById } from '../data/characters';
import { scenarioById } from '../data/scenarios';
import { Avatar } from '../components/Avatar';

const EXAMPLES = ['Get promoted to senior by June', 'Protect my weekends from work', 'Land my first three clients', 'Feel closer to my partner', 'Build a network in my new city'];
const CATS: { id: PathId | 'venture'; label: string }[] = [...PATHS.map((p) => ({ id: p.id, label: p.short })), { id: 'venture', label: 'Business' }];

/** Milestone stickers, one per conversation, laid out in a loose arc. */
export function milestoneStickers(steps: ConversationStep[]): Sticker[] {
  const arts = ['message', 'handshake', 'flag', 'trophy', 'key', 'star'];
  // Fixed, non-overlapping slots in the lower part of the board; generated stickers go above.
  const slots = [[24, 40], [74, 44], [26, 68], [74, 72], [24, 90], [72, 92]];
  return steps.map((st, i) => {
    const [x, y] = slots[i % slots.length];
    return { id: uid(), kind: 'milestone', stepId: st.id, art: arts[i % arts.length], palette: i, label: st.title, x, y, rot: ((i * 13) % 14) - 7, scale: 0.9 };
  });
}

export function GoalSetup({ initialTitle = '' }: { initialTitle?: string }) {
  const { state, dispatch } = useStore();
  const { back, replace } = useNav();
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState(initialTitle);
  const [cat, setCat] = useState<PathId | 'venture' | null>(null);
  const [deadline, setDeadline] = useState(localDate(addDays(new Date(), 42)));
  const [outcome, setOutcome] = useState('');
  const [obstacle, setObstacle] = useState('');
  const [plan, setPlan] = useState('');
  const [who, setWho] = useState('');
  const [building, setBuilding] = useState(false);
  const [steps, setSteps] = useState<ConversationStep[]>([]);
  const detected = useMemo(() => detectPath(title), [title]);
  const category = cat ?? detected;
  const limit = STEP_LIMIT[state.tier];

  useEffect(() => {
    if (step !== 3) return;
    setBuilding(true);
    const t = setTimeout(() => {
      setSteps(planGoal({ title, path: category, obstacle, counterpart: who.trim() }).steps);
      setBuilding(false);
    }, 1600);
    return () => clearTimeout(t);
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (obstacle && !plan) setPlan(`If ${obstacle.replace(/\.$/, '').toLowerCase()}, then I will `);
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  function create() {
    // Keep every step: ones past the plan's limit show as locked on the goal screen.
    const kept = steps;
    const path = category === 'venture' ? 'career' : category;
    const goal: Goal = {
      id: uid(), title: title.trim(), deadline, path, status: 'active', createdAt: Date.now(), steps: kept,
      woop: { wish: title.trim(), outcome: outcome.trim(), obstacle: obstacle.trim(), plan: plan.trim() },
      stickers: milestoneStickers(kept),
    };
    dispatch({ type: 'addGoal', goal });
    replace({ kind: 'goal', id: goal.id });
  }
  const move = (i: number, d: -1 | 1) => setSteps((s) => { const j = i + d; if (j < 0 || j >= s.length) return s; const n = [...s]; [n[i], n[j]] = [n[j], n[i]]; return n; });

  const canNext = step === 0 ? title.trim().length > 3 : true;
  return (
    <div className="flex h-full flex-col bg-ivory">
      <div className="flex items-center gap-2 px-2 pt-2">
        <IconButton label="Back" onClick={() => (step ? setStep(step - 1) : back())}><ChevronLeft size={22} /></IconButton>
        <div className="flex flex-1 gap-1.5 pr-4" aria-label={`Step ${step + 1} of 4`}>{[0, 1, 2, 3].map((i) => <div key={i} className={cx('h-1 flex-1 rounded-full', i <= step ? 'bg-plum' : 'bg-line')} />)}</div>
      </div>
      <div key={step} className="flex-1 animate-rise overflow-y-auto px-6 pb-6 pt-4">
        {step === 0 && (
          <>
            <h1 className="font-display text-[34px] leading-[1.05] text-ink">What do you want to achieve?</h1>
            <p className="mt-2 text-[15px] text-ink-mute">Be specific. A goal that depends on other people works best here.</p>
            <label htmlFor="g-title" className="sr-only">Your goal</label>
            <textarea id="g-title" rows={2} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="e.g. Get promoted to senior by June" className="mt-5 w-full resize-none rounded-[22px] border border-line bg-ivory-50 p-4 text-[18px] text-ink outline-none placeholder:text-ink-faint focus:border-plum" autoFocus />
            <div className="mt-2 flex flex-wrap gap-2">{EXAMPLES.map((e) => <Chip key={e} onClick={() => setTitle(e)} className="!h-9 text-[13px]">{e}</Chip>)}</div>
            <h2 className="mt-6 text-[13px] font-medium text-ink-mute">Area {cat === null && title && <span className="text-plum">· suggested</span>}</h2>
            <div className="mt-2 flex flex-wrap gap-2">{CATS.map((c) => <Chip key={c.id} active={category === c.id} onClick={() => setCat(c.id)}>{c.label}</Chip>)}</div>
            <label htmlFor="g-deadline" className="mt-6 block text-[13px] font-medium text-ink-mute">Target date</label>
            <input id="g-deadline" type="date" min={localDate()} value={deadline} onChange={(e) => setDeadline(e.target.value)} className="mt-2 h-12 w-full rounded-2xl border border-line bg-ivory-50 px-4 text-[16px] text-ink [color-scheme:dark]" />
          </>
        )}
        {step === 1 && (
          <>
            <h1 className="font-display text-[34px] leading-[1.05] text-ink">Picture it, then plan for what gets in the way.</h1>
            <p className="mt-2 text-[15px] text-ink-mute">Imagining success alone can quietly lower effort. Pairing it with your real obstacle and an if-then plan works better (the WOOP method).</p>
            <label htmlFor="g-out" className="mt-6 block text-[15px] font-medium text-ink">Outcome: what’s the best part of getting there?</label>
            <textarea id="g-out" rows={2} value={outcome} onChange={(e) => setOutcome(e.target.value)} placeholder="e.g. Leading the platform team and being paid for it" className="mt-2 w-full resize-none rounded-2xl border border-line bg-ivory-50 p-3 text-[16px] text-ink outline-none placeholder:text-ink-faint focus:border-plum" />
            <label htmlFor="g-obs" className="mt-5 block text-[15px] font-medium text-ink">Obstacle: what in you is most likely to get in the way?</label>
            <textarea id="g-obs" rows={2} value={obstacle} onChange={(e) => setObstacle(e.target.value)} placeholder="e.g. I avoid asking because I don’t want to seem pushy" className="mt-2 w-full resize-none rounded-2xl border border-line bg-ivory-50 p-3 text-[16px] text-ink outline-none placeholder:text-ink-faint focus:border-plum" />
            <p className="mt-2 text-[13px] text-ink-faint">Name something inside your control: a habit, a fear, a feeling. Not other people.</p>
          </>
        )}
        {step === 2 && (
          <>
            <h1 className="font-display text-[34px] leading-[1.05] text-ink">Make the plan, and name who’s involved.</h1>
            <label htmlFor="g-plan" className="mt-6 block text-[15px] font-medium text-ink">Your if-then plan</label>
            <textarea id="g-plan" rows={3} value={plan} onChange={(e) => setPlan(e.target.value)} placeholder="If I start to avoid it, then I will book the meeting before lunch that day." className="mt-2 w-full resize-none rounded-2xl border border-line bg-ivory-50 p-3 text-[16px] text-ink outline-none placeholder:text-ink-faint focus:border-plum" />
            <label htmlFor="g-who" className="mt-6 block text-[15px] font-medium text-ink">Who will you need to talk to? <span className="font-normal text-ink-mute">(optional)</span></label>
            <input id="g-who" value={who} onChange={(e) => setWho(e.target.value)} maxLength={40} placeholder="e.g. Marcus, my manager" className="mt-2 h-12 w-full rounded-2xl border border-line bg-ivory-50 px-4 text-[16px] text-ink outline-none placeholder:text-ink-faint focus:border-plum" />
            <p className="mt-2 text-[13px] text-ink-faint">Only used to personalise your rehearsals on this device.</p>
          </>
        )}
        {step === 3 && (building ? (
          <div className="grid h-full place-items-center text-center">
            <div><Loader2 size={32} className="mx-auto animate-spin text-plum" /><p className="mt-4 font-display text-[26px] text-ink">Mapping the conversations…</p><p className="mt-1 text-[14px] text-ink-mute">Working out who you’ll need to talk to, and in what order</p></div>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-2"><h1 className="font-display text-[32px] leading-[1.05] text-ink">The conversations between you and your goal</h1></div>
            <div className="mt-2"><SimBadge>Simulated planner</SimBadge></div>
            <p className="mt-3 text-[15px] text-ink-mute">Reorder or remove anything that doesn’t fit. You’ll rehearse each one before having it for real.</p>
            {styleTip(state.workStyle) && <p className="mt-3 rounded-2xl bg-plum/10 p-3 text-[14px] text-ink-soft ring-1 ring-plum/25">{styleTip(state.workStyle)}</p>}
            <ol className="mt-4 space-y-2">
              {steps.map((st, i) => {
                const sc = st.scenario ?? scenarioById(st.scenarioId);
                const locked = i >= limit;
                return (
                  <li key={st.id} className={cx('glass flex items-center gap-3 rounded-[20px] border border-white/10 p-3', locked && 'opacity-50')}>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-plum text-[13px] font-semibold text-ivory">{i + 1}</span>
                    {sc && <Avatar spec={charById(sc.characterId).avatar} size={36} />}
                    <div className="min-w-0 flex-1"><div className="text-[15px] font-semibold leading-tight text-ink">{st.title}</div><div className="text-[12px] text-ink-mute">{st.counterpart.name ?? st.counterpart.role}</div></div>
                    {locked ? <Lock size={14} className="text-ink-mute" aria-label="Premium" /> : (
                      <div className="flex">
                        <IconButton label="Move up" onClick={() => move(i, -1)} className="!h-9 !w-9"><ArrowUp size={15} /></IconButton>
                        <IconButton label="Move down" onClick={() => move(i, 1)} className="!h-9 !w-9"><ArrowDown size={15} /></IconButton>
                        <IconButton label="Remove" onClick={() => setSteps((s) => s.filter((x) => x.id !== st.id))} className="!h-9 !w-9"><Trash2 size={15} /></IconButton>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
            {steps.length > limit && <p className="mt-3 text-[13px] text-ink-mute">Free plans keep the first {limit} conversations. Premium maps the full path.</p>}
          </>
        ))}
      </div>
      {!(step === 3 && building) && (
        <div className="border-t border-white/5 bg-ivory-100/90 px-6 py-4 backdrop-blur">
          {step < 3 ? <Button size="lg" className="w-full" disabled={!canNext} onClick={() => setStep(step + 1)}>Next <ArrowRight size={18} /></Button>
            : <Button size="lg" className="w-full" disabled={!steps.length} onClick={create}>Create goal</Button>}
        </div>
      )}
    </div>
  );
}
