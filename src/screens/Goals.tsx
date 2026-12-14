import { Plus, ChevronRight, Target } from 'lucide-react';
import { useNav } from '../state/nav';
import { activeGoals, useStore } from '../state/store';
import { goalProgress, nextStep, STEP_LABEL } from '../services/goals/planner';
import { GOAL_LIMIT } from '../data/plans';
import { pathById } from '../data/paths';
import { Button, Ring, SectionTitle } from '../components/ui';
import { MiniBoard } from './Board';
import { daysLeft } from './GoalDetail';
import type { Goal } from '../types';

export function useStartGoal() {
  const { state } = useStore();
  const { open } = useNav();
  return () => (activeGoals(state).length >= GOAL_LIMIT[state.tier]
    ? open({ kind: 'paywall', reason: state.tier === 'free' ? 'Free includes one active goal. Premium lets you work on three at once.' : 'Premium includes three active goals. Elite removes the limit.' })
    : open({ kind: 'goalSetup' }));
}

function GoalCard({ g }: { g: Goal }) {
  const { open } = useNav();
  const pr = goalProgress(g);
  const nx = nextStep(g);
  const dl = daysLeft(g.deadline);
  return (
    <button onClick={() => open({ kind: 'goal', id: g.id })} className="glass w-full overflow-hidden rounded-[26px] border border-white/10 text-left">
      <MiniBoard goal={g} height={110} />
      <div className="flex items-center gap-4 p-4">
        <Ring value={pr.pct} size={56} stroke={5} color="url(#ringGrad)" track="rgba(255,255,255,.08)"><span className="text-[13px] font-semibold text-ink tnum">{pr.done}/{pr.total}</span></Ring>
        <div className="min-w-0 flex-1">
          <div className="text-[12px] font-medium" style={{ color: pathById(g.path).ink }}>{pathById(g.path).short}{dl !== null && ` · ${dl < 0 ? 'past target date' : `${dl} days left`}`}</div>
          <div className="truncate text-[17px] font-semibold text-ink">{g.title}</div>
          {nx && <div className="truncate text-[13px] text-ink-mute">Next: {nx.title} · {STEP_LABEL[nx.status].toLowerCase()}</div>}
        </div>
        <ChevronRight size={18} className="text-ink-mute" aria-hidden />
      </div>
    </button>
  );
}

export function Goals() {
  const { state } = useStore();
  const start = useStartGoal();
  const active = activeGoals(state);
  const other = state.goals.filter((g) => g.status !== 'active');
  const realDone = state.goals.flatMap((g) => g.steps).filter((s) => s.status === 'done').length;

  return (
    <div className="pb-8">
      <div className="flex items-end justify-between px-5 pt-6">
        <div>
          <h1 className="font-display text-[40px] leading-none text-ink">Goals</h1>
          <p className="mt-2 text-[15px] text-ink-mute">{realDone ? `${realDone} real conversation${realDone > 1 ? 's' : ''} had so far` : 'Every goal runs through a few conversations.'}</p>
        </div>
        <button onClick={start} aria-label="New goal" className="grid h-12 w-12 place-items-center rounded-full bg-cta text-cta-ink shadow-lift"><Plus size={22} /></button>
      </div>

      {active.length === 0 ? (
        <div className="mx-4 mt-6 rounded-[28px] border border-white/10 p-6 text-center glass">
          <Target size={32} className="mx-auto text-plum" aria-hidden />
          <p className="mt-3 font-display text-[26px] leading-tight text-ink">Most goals are blocked by a conversation you haven’t had.</p>
          <p className="mt-2 text-[15px] text-ink-mute">Set one goal. We’ll map the conversations it needs and help you rehearse each one.</p>
          <Button size="lg" className="mt-5 w-full" onClick={start}>Set a goal</Button>
        </div>
      ) : (
        <section className="mt-6 space-y-3 px-4" aria-label="Active goals">{active.map((g) => <GoalCard key={g.id} g={g} />)}</section>
      )}
      <p className="mt-3 px-5 text-[13px] text-ink-faint tnum">{active.length} of {GOAL_LIMIT[state.tier] === Infinity ? 'unlimited' : GOAL_LIMIT[state.tier]} active goals on your plan</p>

      {other.length > 0 && (
        <section className="mt-8 px-5">
          <SectionTitle>Completed and paused</SectionTitle>
          <div className="space-y-3">{other.map((g) => <GoalCard key={g.id} g={g} />)}</div>
        </section>
      )}
    </div>
  );
}
