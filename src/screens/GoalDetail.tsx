import { useState } from 'react';
import { ArrowDown, ArrowUp, CalendarDays, Check, ChevronRight, Lock, MessageCircleHeart, MoreHorizontal, Pencil, Play, SlidersHorizontal, Trash2 } from 'lucide-react';
import { useNav } from '../state/nav';
import { useStore } from '../state/store';
import { goalProgress, nextStep, STEP_LABEL, styleTip } from '../services/goals/planner';
import { STEP_LIMIT } from '../data/plans';
import { pathById } from '../data/paths';
import { charById } from '../data/characters';
import { scenarioById } from '../data/scenarios';
import { Avatar } from '../components/Avatar';
import { Button, Header, IconButton, Ring, Sheet } from '../components/ui';
import { OutcomeSheet, ScheduleSheet } from '../components/StepSheets';
import { MiniBoard } from './Board';
import { cx, localDate, parseLocal } from '../lib/util';
import type { ConversationStep, Woop } from '../types';

export function daysLeft(deadline?: string) {
  if (!deadline) return null;
  return Math.round((+parseLocal(deadline) - +parseLocal(localDate())) / 864e5);
}
const fmt = (d: string) => parseLocal(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const STATUS_TONE: Record<ConversationStep['status'], string> = { planned: 'bg-white/10 text-ink-soft', rehearsed: 'bg-plum/15 text-plum', scheduled: 'bg-[#4AA3E0]/15 text-[#8CC8F0]', done: 'bg-sage-100 text-sage-700' };

export function GoalDetail({ id }: { id: string }) {
  const { state, dispatch } = useStore();
  const { back, open } = useNav();
  const g = state.goals.find((x) => x.id === id);
  const [sheet, setSheet] = useState<null | { kind: 'schedule' | 'outcome'; step: ConversationStep } | { kind: 'menu' } | { kind: 'woop' }>(null);
  const [woop, setWoop] = useState<Woop | null>(null);
  const [toast, setToast] = useState('');
  if (!g) return <div className="h-full bg-ivory"><Header onBack={back} /><p className="p-6 text-ink-mute">This goal was deleted.</p></div>;

  const pr = goalProgress(g);
  const nx = nextStep(g);
  const dl = daysLeft(g.deadline);
  const limit = STEP_LIMIT[state.tier];
  const path = pathById(g.path);
  const rehearse = (st: ConversationStep) => open({ kind: 'scenario', id: st.scenarioId, goalId: g.id, stepId: st.id });
  const flash = (t: string) => { setToast(t); setTimeout(() => setToast(''), 2400); };

  const primary = !nx
    ? { label: g.status === 'done' ? 'Goal complete' : 'Mark goal complete', icon: Check, run: () => { dispatch({ type: 'updateGoal', id: g.id, patch: { status: 'done', completedAt: Date.now() } }); flash('Goal complete. That took courage.'); } }
    : nx.status === 'planned' ? { label: 'Rehearse it', icon: Play, run: () => rehearse(nx) }
      : nx.status === 'rehearsed' ? { label: 'Schedule the real one', icon: CalendarDays, run: () => setSheet({ kind: 'schedule', step: nx }) }
        : { label: 'Log how it went', icon: Check, run: () => setSheet({ kind: 'outcome', step: nx }) };

  return (
    <div className="relative h-full overflow-y-auto bg-ivory pb-12">
      <Header clear onBack={back} title="Goal" right={<IconButton label="Goal options" onClick={() => setSheet({ kind: 'menu' })}><MoreHorizontal size={20} /></IconButton>} />
      <div className="px-5">
        <div className="flex items-center gap-4">
          <Ring value={pr.pct} size={84} stroke={7} color="url(#ringGrad)" track="rgba(255,255,255,.08)"><div className="text-center leading-none"><div className="font-display text-[24px] text-ink tnum">{pr.done}/{pr.total}</div><div className="mt-0.5 text-[10px] text-ink-mute">done</div></div></Ring>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium" style={{ color: path.ink }}>{path.name}{g.status !== 'active' && ` · ${g.status}`}</div>
            <h1 className="font-display text-[28px] leading-[1.05] text-ink">{g.title}</h1>
            {g.deadline && <div className="mt-1 text-[13px] text-ink-mute">Target {fmt(g.deadline)}{dl !== null && (dl >= 0 ? ` · ${dl} days left` : ' · past target')}</div>}
          </div>
        </div>

        {g.status === 'active' && (
          <div className="amber-card mt-6 rounded-[26px] p-5 text-ivory shadow-lift">
            <div className="text-[13px] font-medium text-ivory/70">{nx ? 'Your next step' : 'Every conversation is done'}</div>
            <div className="mt-1 text-[22px] font-semibold leading-tight">{nx ? nx.title : 'Close the loop on this goal'}</div>
            {nx && <div className="mt-1 text-[14px] text-ivory/75">{nx.objective}</div>}
            {nx?.dueDate && <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-ivory/15 px-2.5 py-1 text-[12px] font-medium"><CalendarDays size={13} /> {fmt(nx.dueDate)}</div>}
            <Button className="mt-4 w-full !bg-ivory !text-ink !shadow-none" onClick={primary.run}><primary.icon size={17} /> {primary.label}</Button>
            {nx && nx.status !== 'planned' && <button className="mt-2 w-full text-center text-[13px] font-medium text-ivory/75 underline" onClick={() => rehearse(nx)}>Rehearse again</button>}
          </div>
        )}

        {styleTip(state.workStyle) ? (
          <p className="mt-4 flex gap-2 rounded-2xl bg-plum/10 p-3 text-[14px] text-ink-soft ring-1 ring-plum/25"><SlidersHorizontal size={16} className="mt-0.5 shrink-0 text-plum" aria-hidden />{styleTip(state.workStyle)}</p>
        ) : (
          <button onClick={() => open({ kind: 'workStyle' })} className="mt-4 flex w-full items-center gap-2 rounded-2xl bg-plum/10 p-3 text-left text-[14px] text-ink-soft ring-1 ring-plum/25"><SlidersHorizontal size={16} className="shrink-0 text-plum" aria-hidden /><span className="flex-1">Get tips matched to how you like to communicate (2 min)</span><ChevronRight size={16} /></button>
        )}

        <h2 className="mt-8 font-display text-[24px] text-ink">Conversation map</h2>
        <ol className="mt-3 space-y-2">
          {g.steps.map((st, i) => {
            const sc = st.scenario ?? scenarioById(st.scenarioId);
            const locked = i >= limit;
            return (
              <li key={st.id} className={cx('glass rounded-[22px] border border-white/10 p-4', locked && 'opacity-55')}>
                <div className="flex items-start gap-3">
                  <span className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-full text-[13px] font-semibold', st.status === 'done' ? 'bg-sage-500 text-ivory' : 'bg-plum text-ivory')}>{st.status === 'done' ? <Check size={15} strokeWidth={3} /> : i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[16px] font-semibold leading-tight text-ink">{st.title}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px]">
                      <span className={cx('rounded-full px-2 py-0.5 font-medium', STATUS_TONE[st.status])}>{STEP_LABEL[st.status]}</span>
                      {st.dueDate && st.status !== 'done' && <span className="text-ink-mute">{fmt(st.dueDate)}</span>}
                      {st.sessionIds.length > 0 && <span className="text-ink-mute">{st.sessionIds.length} rehearsal{st.sessionIds.length > 1 ? 's' : ''}</span>}
                    </div>
                    {st.realOutcome?.note && <p className="mt-2 text-[13px] italic text-ink-mute">“{st.realOutcome.note}”</p>}
                  </div>
                  {sc && <Avatar spec={charById(sc.characterId).avatar} size={36} />}
                </div>
                {locked ? (
                  <button onClick={() => open({ kind: 'paywall', reason: 'Free plans include the first three conversations of a goal. Premium maps the whole path.' })} className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-plum"><Lock size={13} /> Unlock with Premium</button>
                ) : st.status !== 'done' && g.status === 'active' && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Button size="sm" variant="secondary" onClick={() => rehearse(st)}><Play size={14} /> Rehearse</Button>
                    <Button size="sm" variant="secondary" onClick={() => setSheet({ kind: 'schedule', step: st })}><CalendarDays size={14} /> {st.dueDate ? 'Move' : 'Schedule'}</Button>
                    <Button size="sm" variant="secondary" onClick={() => setSheet({ kind: 'outcome', step: st })}><Check size={14} /> Log</Button>
                    <span className="ml-auto flex">
                      <IconButton label={`Move “${st.title}” up`} className="!h-9 !w-9" onClick={() => dispatch({ type: 'moveStep', goalId: g.id, stepId: st.id, dir: -1 })}><ArrowUp size={15} /></IconButton>
                      <IconButton label={`Move “${st.title}” down`} className="!h-9 !w-9" onClick={() => dispatch({ type: 'moveStep', goalId: g.id, stepId: st.id, dir: 1 })}><ArrowDown size={15} /></IconButton>
                      <IconButton label={`Remove “${st.title}”`} className="!h-9 !w-9" onClick={() => dispatch({ type: 'removeStep', goalId: g.id, stepId: st.id })}><Trash2 size={15} /></IconButton>
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <div className="mt-8 flex items-end justify-between"><h2 className="font-display text-[24px] text-ink">Goal board</h2><button className="text-[14px] text-plum" onClick={() => open({ kind: 'board', goalId: g.id })}>Open board</button></div>
        <button onClick={() => open({ kind: 'board', goalId: g.id })} className="mt-3 block w-full overflow-hidden rounded-[24px] border border-white/10" aria-label="Open goal board"><MiniBoard goal={g} height={190} /></button>
        <p className="mt-2 text-[13px] text-ink-mute">Milestone stickers light up when you log the real conversation.</p>

        <div className="mt-8 flex items-end justify-between"><h2 className="font-display text-[24px] text-ink">Your plan (WOOP)</h2><button className="inline-flex items-center gap-1 text-[14px] text-plum" onClick={() => { setWoop(g.woop); setSheet({ kind: 'woop' }); }}><Pencil size={13} /> Edit</button></div>
        <dl className="glass mt-3 divide-y divide-white/5 rounded-[22px] border border-white/10 px-4">
          {([['Wish', g.woop.wish], ['Outcome', g.woop.outcome], ['Obstacle', g.woop.obstacle], ['If-then plan', g.woop.plan]] as const).map(([k, v]) => (
            <div key={k} className="py-3"><dt className="text-[12px] font-medium text-plum">{k}</dt><dd className="mt-0.5 text-[15px] text-ink">{v || <span className="text-ink-faint">Not set yet</span>}</dd></div>
          ))}
        </dl>

        <button onClick={() => open({ kind: 'mentors', goalId: g.id })} className="glass mt-6 flex w-full items-center gap-3 rounded-[22px] border border-white/10 p-4 text-left">
          <MessageCircleHeart size={24} className="shrink-0 text-plum" aria-hidden />
          <span className="flex-1"><span className="block text-[16px] font-semibold text-ink">Stuck? Talk it through with a mentor</span><span className="block text-[13px] text-ink-mute">A short chat that ends with your next action</span></span>
          <ChevronRight size={18} className="text-ink-mute" aria-hidden />
        </button>
      </div>

      {sheet && (sheet.kind === 'schedule' || sheet.kind === 'outcome') && (sheet.kind === 'schedule'
        ? <ScheduleSheet goalId={g.id} step={sheet.step} open onClose={() => setSheet(null)} />
        : <OutcomeSheet goalId={g.id} step={sheet.step} open onClose={() => setSheet(null)} onLogged={(r) => flash(r === 'not-yet' ? 'Saved. Pick a new date when you’re ready.' : 'Logged. Your milestone sticker is lit.')} />)}
      <Sheet open={sheet?.kind === 'menu'} onClose={() => setSheet(null)} title="Goal options">
        <div className="space-y-2">
          {g.status === 'active' ? <Button variant="secondary" className="w-full" onClick={() => { dispatch({ type: 'updateGoal', id: g.id, patch: { status: 'paused' } }); setSheet(null); }}>Pause goal</Button>
            : <Button variant="secondary" className="w-full" onClick={() => { dispatch({ type: 'updateGoal', id: g.id, patch: { status: 'active', completedAt: undefined } }); setSheet(null); }}>Make active again</Button>}
          {g.status !== 'done' && <Button variant="secondary" className="w-full" onClick={() => { dispatch({ type: 'updateGoal', id: g.id, patch: { status: 'done', completedAt: Date.now() } }); setSheet(null); }}>Mark complete</Button>}
          <Button variant="ghost" className="w-full !text-clay-500" onClick={() => { dispatch({ type: 'deleteGoal', id: g.id }); back(); }}>Delete goal and its board</Button>
        </div>
      </Sheet>
      <Sheet open={sheet?.kind === 'woop'} onClose={() => setSheet(null)} title="Edit your plan">
        {woop && (
          <div className="space-y-3">
            {(['wish', 'outcome', 'obstacle', 'plan'] as const).map((k) => (
              <div key={k}>
                <label htmlFor={`woop-${k}`} className="text-[13px] font-medium capitalize text-ink-mute">{k === 'plan' ? 'If-then plan' : k}</label>
                <textarea id={`woop-${k}`} rows={2} value={woop[k]} onChange={(e) => setWoop({ ...woop, [k]: e.target.value })} className="mt-1 w-full resize-none rounded-2xl border border-line bg-ivory-200 p-3 text-[16px] text-ink outline-none focus:border-plum" />
              </div>
            ))}
            <Button size="lg" className="w-full" onClick={() => { dispatch({ type: 'updateGoal', id: g.id, patch: { woop } }); setSheet(null); }}>Save</Button>
          </div>
        )}
      </Sheet>
      {toast && <div role="status" className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2 animate-rise rounded-full bg-cta px-4 py-2.5 text-[14px] font-medium text-cta-ink shadow-lift">{toast}</div>}
    </div>
  );
}
