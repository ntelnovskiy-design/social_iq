import { useState } from 'react';
import { ArrowRight, CalendarDays, Check, ChevronDown, Copy, Heart, Layers, MessageSquare, Quote, RotateCcw, Sparkles, Target, Wand2, Zap, type LucideIcon } from 'lucide-react';
import type { SessionRecord, Difficulty, SkillKey } from '../types';
import type { SessionFeedback } from '../services/ai/types';
import { scenarioById, DIFFICULTIES } from '../data/scenarios';
import { charById } from '../data/characters';
import { SKILLS } from '../data/paths';
import { Bar, Button, Header, Ring, SimBadge } from '../components/ui';
import { useNav } from '../state/nav';
import { useStore, extraScenarios } from '../state/store';
import { avg, cx } from '../lib/util';
import { DIFF_TIER } from './ScenarioDetail';
import { canAccess } from '../state/store';
import { ScheduleSheet } from '../components/StepSheets';

const ICON: Record<SkillKey, LucideIcon> = { assertiveness: Zap, clarity: MessageSquare, empathy: Heart, regulation: Layers, effectiveness: Target };
const OUTCOME = { resolved: { label: 'Outcome reached', tone: 'bg-sage-100 text-sage-700' }, partial: { label: 'Partly reached', tone: 'bg-lavender-100 text-plum' }, stalled: { label: 'Not reached yet', tone: 'bg-clay-50 text-clay-500' } };

export function Results({ session, feedback }: { session: SessionRecord; feedback: SessionFeedback }) {
  const { state } = useStore();
  const { closeAll, replace, go, open } = useNav();
  const goal = session.goalId ? state.goals.find((g) => g.id === session.goalId) : undefined;
  const step = goal?.steps.find((x) => x.id === session.stepId);
  const [scheduling, setScheduling] = useState(false);
  const sc = scenarioById(session.scenarioId, extraScenarios(state))!;
  const ch = charById(sc.characterId);
  const [copied, setCopied] = useState<string | null>(null);
  const [showT, setShowT] = useState(false);
  const prev = state.sessions.filter((s) => s.scenarioId === session.scenarioId && s.id !== session.id).sort((a, b) => b.ts - a.ts)[0];
  const others = state.sessions.filter((s) => s.id !== session.id).sort((a, b) => a.ts - b.ts).slice(-5);
  const delta = (k: SkillKey) => (others.length ? Math.round(session.scores[k] - avg(others.map((o) => o.scores[k]))) : 0);
  const nextDiff = DIFFICULTIES[Math.min(3, DIFFICULTIES.indexOf(session.difficulty) + 1)] as Difficulty;
  const isPremiumDetail = state.tier !== 'free';

  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); setCopied(text); setTimeout(() => setCopied(null), 1600); } catch { setCopied(null); }
  }
  const retry = (d: Difficulty) => replace(canAccess(DIFF_TIER[d], state.tier) ? { kind: 'studio', id: sc.id, difficulty: d, mode: state.tier === 'free' ? 'text' : state.profile.mode, goalId: session.goalId, stepId: session.stepId } : { kind: 'paywall', reason: `${d} difficulty is included with ${DIFF_TIER[d] === 'elite' ? 'Elite' : 'Premium'}.` });

  return (
    <div className="h-full overflow-y-auto bg-ivory pb-10">
      <Header clear onBack={closeAll} title="Session results" right={<SimBadge>Simulated</SimBadge>} />
      <div className="px-5">
        <div className="flex items-center justify-between gap-2 text-[13px] text-ink-mute"><span>{sc.title} · {session.difficulty}</span><span className={cx('rounded-full px-2.5 py-1 text-[12px] font-medium', OUTCOME[feedback.outcome].tone)}>{OUTCOME[feedback.outcome].label}</span></div>
        <div className="mt-5 grid grid-cols-[auto_1fr] items-center gap-5">
          <div className="rounded-full" style={{ boxShadow: '0 0 50px 4px rgba(255,130,20,.35)' }}>
            <Ring value={feedback.overall} size={136} stroke={9} color="url(#ringGrad)" track="rgba(255,255,255,.08)">
              <div className="text-center"><div className="font-display text-[44px] leading-none text-ink tnum">{feedback.overall}<span className="text-[20px]">%</span></div><div className="mt-1 text-[11px] leading-tight text-ink-mute">Communication<br />score</div></div>
            </Ring>
          </div>
          <div className="space-y-2.5">
            {SKILLS.map((s) => (
              <div key={s.key} className="grid grid-cols-[18px_1fr] items-center gap-2">
                {(() => { const I = ICON[s.key]; return <I size={16} className="text-plum" aria-hidden />; })()}
                <div>
                  <div className="flex justify-between text-[12px]"><span className="truncate text-ink-soft">{s.short}</span><span className="text-ink tnum">{feedback.scores[s.key]}%</span></div>
                  <div className="mt-1"><Bar value={feedback.scores[s.key]} height={5} /></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <h1 className="mt-6 font-display text-[28px] leading-[1.05] text-ink">{feedback.headline}</h1>
        {prev && <p className="mt-1 text-[14px] text-ink-mute tnum">{feedback.overall - prev.overall >= 0 ? '+' : ''}{feedback.overall - prev.overall} vs your last attempt</p>}
        <p className="glass mt-4 rounded-2xl border border-white/10 p-3.5 text-[14px] leading-relaxed text-ink-soft">{sc.closers[feedback.outcome]}</p>
        {goal && step ? (
          <div className="mt-5 rounded-[24px] bg-cta/10 p-4 ring-1 ring-cta/20">
            <div className="text-[12px] font-medium text-plum">Step {goal.steps.indexOf(step) + 1} of “{goal.title}”</div>
            <p className="mt-1 text-[15px] text-ink">{step.status === 'done' ? 'You’ve already had this one for real.' : step.dueDate ? 'Rehearsed. Your real conversation is on the calendar.' : 'Rehearsed. The next step is the real conversation: put a date on it.'}</p>
            <div className="mt-3 flex gap-2">
              {step.status !== 'done' && <Button className="flex-1" onClick={() => setScheduling(true)}><CalendarDays size={17} /> {step.dueDate ? 'Change date' : 'Schedule it'}</Button>}
              <Button variant="secondary" className="flex-1" onClick={() => { closeAll(); open({ kind: 'goal', id: goal.id }); }}>Back to goal</Button>
            </div>
            <button className="mt-3 inline-flex w-full items-center justify-center gap-1.5 text-[14px] text-ink-soft" onClick={() => retry(session.difficulty)}><RotateCcw size={15} /> Rehearse again</button>
          </div>
        ) : (
          <Button size="lg" className="mt-5 w-full" onClick={() => retry(session.difficulty)}><RotateCcw size={18} /> Try again</Button>
        )}
      </div>

      <section className="px-5 pt-8" aria-labelledby="r-skills">
        <h2 id="r-skills" className="font-display text-[24px] text-ink">Skill detail</h2>
        <div className="mt-4 space-y-4">
          {SKILLS.map((s) => {
            const d = delta(s.key);
            return (
              <div key={s.key}>
                <div className="mb-1.5 flex items-baseline justify-between gap-2">
                  <span className="text-[15px] font-medium text-ink">{s.label}{sc.focus.includes(s.key) && <span className="ml-2 text-[12px] font-normal text-plum">focus</span>}</span>
                  <span className="text-[14px] text-ink tnum">{others.length > 0 && <span className={cx('mr-2 text-[12px]', d >= 0 ? 'text-sage-700' : 'text-clay-500')}>{d >= 0 ? '+' : ''}{d} vs average</span>}</span>
                </div>
                {isPremiumDetail && <p className="text-[13px] text-ink-mute">{s.desc}</p>}
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[12px] text-ink-faint">Scores are educational feedback from a simulated coach, not a validated psychological assessment.</p>
      </section>

      <section className="mt-8 grid gap-3 px-4">
        <div className="glass rounded-[24px] border border-white/10 p-5">
          <h2 className="flex items-center gap-2 font-display text-[22px] text-ink"><Sparkles size={18} className="text-plum" aria-hidden />What went well</h2>
          <ul className="mt-2 space-y-2.5">{feedback.wentWell.map((w) => <li key={w} className="flex gap-2.5 text-[15px] leading-relaxed text-ink"><Check size={18} className="mt-0.5 shrink-0 text-plum" aria-hidden />{w}</li>)}</ul>
        </div>
        <div className="glass rounded-[24px] border border-white/10 p-5">
          <h2 className="flex items-center gap-2 font-display text-[22px] text-ink"><Target size={18} className="text-plum" aria-hidden />How to improve</h2>
          <ul className="mt-2 space-y-2.5">{(isPremiumDetail ? feedback.improve : feedback.improve.slice(0, 1)).map((w) => <li key={w} className="flex gap-2.5 text-[15px] leading-relaxed text-ink"><ArrowRight size={18} className="mt-0.5 shrink-0 text-plum" aria-hidden />{w}</li>)}</ul>
        </div>
      </section>

      {(feedback.rewrite || feedback.bestLine) && (
        <section className="mt-3 grid gap-3 px-4">
          {feedback.bestLine && (
            <div className="rounded-[24px] bg-ivory-50 p-5 shadow-soft">
              <div className="flex items-center gap-2 text-[13px] font-medium text-ink-mute"><Quote size={14} aria-hidden /> Your strongest line</div>
              <p className="mt-2 font-display text-[22px] leading-snug text-ink">“{feedback.bestLine}”</p>
            </div>
          )}
          {feedback.rewrite && (
            <div className="rounded-[24px] bg-ivory-50 p-5 shadow-soft">
              <div className="flex items-center gap-2 text-[13px] font-medium text-ink-mute"><Wand2 size={14} aria-hidden /> Your words, without the softeners</div>
              <p className="mt-2 text-[14px] text-ink-mute line-through decoration-clay/60">{feedback.rewrite.original}</p>
              <p className="mt-2 text-[16px] leading-relaxed text-ink">{feedback.rewrite.improved}</p>
            </div>
          )}
        </section>
      )}

      <section className="mt-8 px-5" aria-labelledby="r-alt">
        <h2 id="r-alt" className="font-display text-[26px] text-ink">Other ways to say it</h2>
        <p className="mt-1 text-[14px] text-ink-mute">Strong responses differ in tone. Pick the one that sounds like you.</p>
        <div className="mt-4 space-y-3">
          {(isPremiumDetail ? sc.alternatives : sc.alternatives.slice(0, 1)).map((a) => (
            <div key={a.tone} className="rounded-[22px] border border-line bg-ivory-50 p-4">
              <div className="flex items-center justify-between"><span className="rounded-full bg-lavender-100 px-2.5 py-0.5 text-[12px] font-medium text-plum">{a.tone}</span>
                <button onClick={() => copy(a.text)} className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-[13px] text-ink-mute hover:bg-ivory-200" aria-label={`Copy ${a.tone} response`}>{copied === a.text ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}</button>
              </div>
              <p className="mt-2 text-[16px] leading-relaxed text-ink">“{a.text}”</p>
              <p className="mt-2 text-[13px] text-ink-mute">{a.why}</p>
            </div>
          ))}
          {!isPremiumDetail && (
            <button onClick={() => replace({ kind: 'paywall', reason: 'Detailed feedback, every alternative response and rewrites are part of Premium.' })} className="w-full rounded-[22px] border border-dashed border-plum-300 p-4 text-[14px] text-plum">
              Unlock {sc.alternatives.length - 1} more responses and detailed feedback with Premium
            </button>
          )}
        </div>
      </section>

      <section className="mt-6 px-5">
        <button onClick={() => setShowT(!showT)} aria-expanded={showT} className="flex h-12 w-full items-center justify-between rounded-2xl bg-ivory-200/60 px-4 text-[15px] text-ink">
          Conversation transcript <ChevronDown size={18} className={cx('transition', showT && 'rotate-180')} />
        </button>
        {showT && (
          <div className="mt-2 space-y-2 rounded-2xl bg-ivory-50 p-4 text-[14px] leading-relaxed">
            {(session.transcript ?? []).map((m) => (
              <p key={m.id} className={m.from === 'system' ? 'italic text-ink-mute' : 'text-ink'}><span className={cx('font-medium', m.from === 'user' ? 'text-plum' : 'text-ink-soft')}>{m.from === 'user' ? 'You' : m.from === 'character' ? ch.name.split(' ')[0] : 'Scene'}: </span>{m.text}</p>
            ))}
            {!state.privacy.saveTranscripts && <p className="text-[12px] text-ink-faint">Transcript saving is off, so this won’t be kept after you leave.</p>}
          </div>
        )}
      </section>

      <div className="mt-8 space-y-2 px-5">
        {nextDiff !== session.difficulty && <Button size="lg" variant="secondary" className="w-full" onClick={() => retry(nextDiff)}>Raise the stakes: {nextDiff}</Button>}
        <Button variant="ghost" className="w-full" onClick={() => { closeAll(); go('progress'); }}>See my progress</Button>
        <div className="flex justify-center pt-2"><SimBadge>Feedback generated by a rule-based simulation</SimBadge></div>
      </div>
      {goal && step && <ScheduleSheet goalId={goal.id} step={step} open={scheduling} onClose={() => setScheduling(false)} />}
    </div>
  );
}
