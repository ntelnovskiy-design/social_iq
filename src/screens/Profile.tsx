import { useState, type ReactNode } from 'react';
import { ChevronRight, Info } from 'lucide-react';
import { PATHS } from '../data/paths';
import { GOAL_LIMIT, PLANS } from '../data/plans';
import { DIFFICULTIES } from '../data/scenarios';
import { Button, Chip, Segmented, Sheet, Toggle } from '../components/ui';
import { useNav } from '../state/nav';
import { activeGoals, useStore } from '../state/store';
import type { PathId } from '../types';

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-7 px-4">
      <h2 className="mb-2 px-1 text-[13px] font-medium text-ink-mute">{title}</h2>
      <div className="divide-y divide-line/70 rounded-[22px] bg-ivory-50 px-4 shadow-soft">{children}</div>
    </section>
  );
}

export function Profile() {
  const { state, dispatch } = useStore();
  const { open, go } = useNav();
  const p = state.profile;
  const set = (patch: Partial<typeof p>) => dispatch({ type: 'profile', patch });
  const plan = PLANS.find((x) => x.id === state.tier)!;
  const [confirm, setConfirm] = useState<null | 'transcripts' | 'history' | 'cancel' | 'reset' | 'ai'>(null);
  const [toast, setToast] = useState('');
  const flash = (t: string) => { setToast(t); setTimeout(() => setToast(''), 2200); };
  const transcripts = state.sessions.filter((s) => s.transcript?.length).length;

  return (
    <div className="pb-10">
      <div className="flex items-center gap-4 px-5 pt-6">
        <div className="grid h-16 w-16 place-items-center rounded-full amber-card font-display text-[30px] text-ivory">{(p.name || '?')[0].toUpperCase()}</div>
        <div className="flex-1">
          <label htmlFor="pf-name" className="sr-only">Name</label>
          <input id="pf-name" value={p.name} onChange={(e) => set({ name: e.target.value })} className="w-full bg-transparent font-display text-[34px] leading-none text-ink outline-none" maxLength={24} />
          <div className="mt-1 text-[14px] text-ink-mute">{plan.name} plan · {state.sessions.length} sessions</div>
        </div>
      </div>

      <Group title="Subscription">
        <div className="py-4">
          <div className="flex items-baseline justify-between"><span className="text-[17px] font-medium text-ink">{plan.name}</span><span className="text-[15px] text-ink tnum">{plan.price}<span className="text-ink-mute">{plan.per}</span></span></div>
          <p className="mt-1 text-[14px] text-ink-mute">
            {state.tier === 'free' ? 'One daily challenge and up to three text simulations a day.' : state.cancelAtPeriodEnd ? `Cancelled. You keep access until ${state.renewsOn}, and you won’t be charged again.` : `Renews ${state.renewsOn ?? 'monthly'}. Cancel anytime.`}
          </p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" variant="quiet" onClick={() => open({ kind: 'paywall' })}>{state.tier === 'free' ? 'See plans' : 'Change plan'}</Button>
            {state.tier !== 'free' && (state.cancelAtPeriodEnd ? <Button size="sm" variant="secondary" onClick={() => { dispatch({ type: 'cancel', value: false }); flash('Subscription resumed'); }}>Resume</Button> : <Button size="sm" variant="secondary" onClick={() => setConfirm('cancel')}>Cancel subscription</Button>)}
          </div>
        </div>
      </Group>

      <Group title="Goals and working style">
        <button onClick={() => go('goals')} className="flex w-full items-center justify-between py-4 text-left">
          <span><span className="block text-[15px] text-ink">Active goals</span><span className="block text-[13px] text-ink-mute tnum">{activeGoals(state).length} of {GOAL_LIMIT[state.tier] === Infinity ? 'unlimited' : GOAL_LIMIT[state.tier]} on your plan</span></span>
          <ChevronRight size={18} className="text-ink-mute" aria-hidden />
        </button>
        <button onClick={() => open({ kind: 'workStyle' })} className="flex w-full items-center justify-between py-4 text-left">
          <span><span className="block text-[15px] text-ink">Working style</span><span className="block text-[13px] text-ink-mute">{state.workStyle ? 'Preferences set. Tap to adjust.' : 'Not set. Tunes tips to how you communicate.'}</span></span>
          <ChevronRight size={18} className="text-ink-mute" aria-hidden />
        </button>
        <button onClick={() => open({ kind: 'mentors' })} className="flex w-full items-center justify-between py-4 text-left">
          <span><span className="block text-[15px] text-ink">Mentors</span><span className="block text-[13px] text-ink-mute">Talk a goal through when you’re stuck</span></span>
          <ChevronRight size={18} className="text-ink-mute" aria-hidden />
        </button>
      </Group>

      <Group title="Focus areas">
        <div className="py-4">
          <p className="mb-3 text-[14px] text-ink-mute">Your practice plan and recommendations follow these (up to three).</p>
          <div className="flex flex-wrap gap-2">
            {PATHS.map((x) => {
              const on = p.goals.includes(x.id);
              return <Chip key={x.id} active={on} onClick={() => set({ goals: on ? p.goals.filter((g) => g !== x.id) : p.goals.length >= 3 ? p.goals : [...p.goals, x.id as PathId] })}>{x.short}</Chip>;
            })}
          </div>
        </div>
      </Group>

      <Group title="Learning preferences">
        <div className="py-4">
          <div className="mb-2 text-[15px] text-ink">Daily session length</div>
          <Segmented label="Daily session length" value={String(p.sessionLength)} onChange={(v) => set({ sessionLength: Number(v) as 5 | 10 | 15 })} options={[{ value: '5', label: '5 min' }, { value: '10', label: '10 min' }, { value: '15', label: '15 min' }]} />
        </div>
        <div className="py-4">
          <div className="mb-2 text-[15px] text-ink">Default response mode</div>
          <Segmented label="Default response mode" value={p.mode} onChange={(v) => set({ mode: v })} options={[{ value: 'text', label: 'Text' }, { value: 'voice', label: 'Voice' }]} />
        </div>
        <div className="py-4">
          <label htmlFor="pf-diff" className="mb-2 block text-[15px] text-ink">Starting difficulty</label>
          <select id="pf-diff" value={p.difficulty} onChange={(e) => set({ difficulty: e.target.value as typeof p.difficulty })} className="h-12 w-full rounded-2xl border border-line bg-ivory-200 px-3 text-[16px] text-ink">
            {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <Toggle id="pf-hints" checked={p.hints} onChange={(v) => set({ hints: v })} label="Coaching hints during sessions" />
      </Group>

      <Group title="Notifications">
        <Toggle id="pf-rem" checked={p.reminders} onChange={(v) => set({ reminders: v })} label="Daily practice reminder" desc="One gentle nudge a day, never more" />
        {p.reminders && (
          <label htmlFor="pf-time" className="flex min-h-[56px] items-center justify-between py-2"><span className="text-[15px] text-ink">Reminder time</span>
            <input id="pf-time" type="time" value={p.reminderTime} onChange={(e) => set({ reminderTime: e.target.value })} className="h-11 rounded-xl border border-line bg-ivory-200 px-3 text-[16px] text-ink" />
          </label>
        )}
        <Toggle id="pf-weekly" checked={p.weeklyInsights} onChange={(v) => set({ weeklyInsights: v })} label="Weekly communication insights" desc="A Sunday summary of what changed" />
        <Toggle id="pf-new" checked={p.newScenarios} onChange={(v) => set({ newScenarios: v })} label="New scenarios in your paths" />
        <p className="py-3 text-[12px] text-ink-faint">Prototype: preferences are saved, but notifications aren’t delivered yet.</p>
      </Group>

      <Group title="Privacy">
        <Toggle id="pf-save" checked={state.privacy.saveTranscripts} onChange={(v) => dispatch({ type: 'privacy', patch: { saveTranscripts: v } })} label="Save conversation transcripts" desc="Off: only scores are kept after each session" />
        <Toggle id="pf-research" checked={state.privacy.shareForResearch} onChange={(v) => dispatch({ type: 'privacy', patch: { shareForResearch: v } })} label="Help improve Social IQ" desc="Share anonymised scores, never transcripts. Off by default." />
        <button className="flex min-h-[56px] w-full items-center justify-between text-left text-[15px] text-ink" onClick={() => setConfirm('transcripts')}>Delete conversation transcripts <span className="text-[13px] text-ink-mute tnum">{transcripts} saved</span></button>
        <button className="flex min-h-[56px] w-full items-center justify-between text-left text-[15px] text-clay-500" onClick={() => setConfirm('history')}>Delete all history and progress <ChevronRight size={16} /></button>
        <p className="py-3 text-[12px] text-ink-faint">All data in this prototype is stored only in this browser.</p>
      </Group>

      <Group title="About the AI">
        <button className="flex min-h-[56px] w-full items-center gap-3 text-left text-[15px] text-ink" onClick={() => setConfirm('ai')}><Info size={18} className="text-plum" /> How feedback works, and its limits</button>
        <button className="flex min-h-[56px] w-full items-center justify-between text-left text-[15px] text-ink-mute" onClick={() => setConfirm('reset')}>Restart onboarding <ChevronRight size={16} /></button>
      </Group>
      <p className="mt-6 px-5 text-center text-[12px] text-ink-faint">Social IQ is a communication-skills training tool. It isn’t therapy, and it doesn’t diagnose or assess anyone’s mental health.</p>

      <Sheet open={confirm === 'cancel'} onClose={() => setConfirm(null)} title="Cancel subscription?">
        <p className="text-[15px] leading-relaxed text-ink-soft">You’ll keep {plan.name} until {state.renewsOn ?? 'the end of this billing period'}. After that you move to Free, and your progress and history stay intact. No fees.</p>
        <Button size="lg" variant="secondary" className="mt-5 w-full" onClick={() => { dispatch({ type: 'cancel', value: true }); setConfirm(null); flash('Subscription cancelled'); }}>Confirm cancellation</Button>
        <Button variant="ghost" className="mt-1 w-full" onClick={() => setConfirm(null)}>Keep {plan.name}</Button>
      </Sheet>
      <Sheet open={confirm === 'transcripts'} onClose={() => setConfirm(null)} title="Delete transcripts?">
        <p className="text-[15px] text-ink-soft">This removes the text of every saved conversation. Your scores and progress stay.</p>
        <Button size="lg" className="mt-5 w-full" onClick={() => { dispatch({ type: 'clearTranscripts' }); setConfirm(null); flash('Transcripts deleted'); }}>Delete transcripts</Button>
      </Sheet>
      <Sheet open={confirm === 'history'} onClose={() => setConfirm(null)} title="Delete everything?">
        <p className="text-[15px] text-ink-soft">This permanently removes all sessions, transcripts, scores and custom scenarios. Your goals and settings stay. This can’t be undone.</p>
        <Button size="lg" className="mt-5 w-full !bg-clay-500" onClick={() => { dispatch({ type: 'clearHistory' }); setConfirm(null); flash('History deleted'); }}>Delete all history</Button>
      </Sheet>
      <Sheet open={confirm === 'reset'} onClose={() => setConfirm(null)} title="Restart onboarding?">
        <p className="text-[15px] text-ink-soft">This clears your profile, plan and history in this browser and starts the welcome flow again.</p>
        <Button size="lg" className="mt-5 w-full" onClick={() => dispatch({ type: 'reset' })}>Restart</Button>
      </Sheet>
      <Sheet open={confirm === 'ai'} onClose={() => setConfirm(null)} title="How feedback works">
        <div className="space-y-3 text-[15px] leading-relaxed text-ink-soft">
          <p>In this prototype, characters and feedback come from a <span className="font-medium text-ink">rule-based simulation</span>, not a live AI model. It looks at observable features of your words: apologies, softeners, “I” statements, acknowledgement, specific requests and heated phrasing.</p>
          <p>Scores are <span className="font-medium text-ink">educational feedback</span> to help you practise. They are not validated psychological measures, and they can’t capture tone of voice, context or relationship history.</p>
          <p>The coach offers possible interpretations of other people’s behaviour, never conclusions, and never labels or diagnoses anyone.</p>
          <p>The production version is designed to connect a large language model, speech services, accounts and payments through the same interfaces.</p>
        </div>
      </Sheet>
      {toast && <div role="status" className="absolute bottom-24 left-1/2 z-50 -translate-x-1/2 animate-rise rounded-full bg-ink px-4 py-2.5 text-[14px] text-ivory-50 shadow-lift">{toast}</div>}
    </div>
  );
}
