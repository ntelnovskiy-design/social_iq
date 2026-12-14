import { useState } from 'react';
import { Check, Copy, Loader2, Lock, Play, ShieldAlert } from 'lucide-react';
import { ai } from '../services';
import type { CoachAnalysis } from '../services/ai/types';
import { Button, Header, SimBadge } from '../components/ui';
import { useNav } from '../state/nav';
import { useStore } from '../state/store';
import { cx } from '../lib/util';

const EXAMPLES = [
  'My manager said my presentation was “a bit all over the place” in front of the whole team, then asked me to redo it by tomorrow.',
  'Me: Are we still on for dinner Friday?\nThem: fine\nMe: You okay?\nThem: whatever, it’s fine',
  'My friend always asks me to cover her shifts at the last minute, and I never know how to say no.',
];
const LIK = { Plausible: 'bg-sage-100 text-sage-700', Possible: 'bg-lavender-100 text-plum', 'Less likely': 'bg-ivory-200 text-ink-mute' };

export function Coach() {
  const { back, open } = useNav();
  const { state, dispatch } = useStore();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<CoachAnalysis | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const free = state.tier === 'free';

  async function run() {
    if (!text.trim()) return;
    setBusy(true); setRes(null);
    setRes(await ai.coach.analyze(text));
    setBusy(false);
  }
  function rehearse() {
    if (!res) return;
    if (state.tier !== 'elite' && state.customScenarios.length >= 1) return open({ kind: 'paywall', reason: 'Custom scenarios from your own situations are part of Elite. Your first one is free to try.' });
    dispatch({ type: 'custom', scenario: res.scenario });
    open({ kind: 'scenario', id: res.scenario.id });
  }
  async function copy(t: string) { try { await navigator.clipboard.writeText(t); setCopied(t); setTimeout(() => setCopied(null), 1500); } catch { /* clipboard refused */ } }

  return (
    <div className="h-full overflow-y-auto bg-ivory pb-10">
      <Header onBack={back} title="AI Communication Coach" />
      <div className="px-5 pt-2">
        <h1 className="font-display text-[36px] leading-[1.05] text-ink">What’s the conversation?</h1>
        <p className="mt-2 text-[15px] text-ink-mute">Describe a situation or paste a message thread. You’ll get possible readings, suggested replies and a rehearsal.</p>
        <label htmlFor="coach-input" className="sr-only">Describe your situation</label>
        <textarea id="coach-input" value={text} onChange={(e) => setText(e.target.value)} rows={6} maxLength={2000} placeholder="e.g. My colleague keeps taking credit for my ideas in meetings…" className="mt-5 w-full resize-none rounded-[22px] border border-line bg-ivory-50 p-4 text-[16px] leading-relaxed text-ink outline-none placeholder:text-ink-faint focus:border-plum" />
        <div className="mt-2 flex gap-2 overflow-x-auto no-scrollbar">
          {EXAMPLES.map((e, i) => <button key={i} onClick={() => setText(e)} className="h-9 shrink-0 rounded-full border border-line px-3 text-[13px] text-ink-mute hover:border-plum-300">{['Criticised at work', 'Pasted thread', 'Friend’s favour'][i]}</button>)}
        </div>
        <Button size="lg" className="mt-4 w-full" onClick={run} disabled={!text.trim() || busy}>{busy ? <><Loader2 size={18} className="animate-spin" /> Reading it carefully…</> : 'Analyse'}</Button>
        <p className="mt-3 flex gap-2 text-[12px] leading-relaxed text-ink-faint"><ShieldAlert size={14} className="mt-0.5 shrink-0" aria-hidden />Text stays on this device in the prototype. Avoid sharing others’ private details. The coach offers possibilities, not facts, and never diagnoses anyone.</p>
      </div>

      {res && (
        <div className="mt-6 animate-rise px-5">
          <div className="flex items-center justify-between"><span className="rounded-full bg-ivory-200 px-3 py-1 text-[13px] text-ink-soft">{res.context} context</span><SimBadge /></div>

          <h2 className="mt-6 font-display text-[26px] text-ink">Possible readings</h2>
          <p className="text-[13px] text-ink-mute">Interpretations, not conclusions. Only the other person knows what they meant.</p>
          <div className="mt-3 space-y-2">
            {res.readings.map((r) => (
              <div key={r.title} className="rounded-[20px] bg-ivory-50 p-4 shadow-soft">
                <div className="flex items-start justify-between gap-2"><span className="text-[15px] font-medium text-ink">{r.title}</span><span className={cx('shrink-0 rounded-full px-2 py-0.5 text-[12px]', LIK[r.likelihood])}>{r.likelihood}</span></div>
                <p className="mt-1 text-[14px] leading-relaxed text-ink-soft">{r.text}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-7 font-display text-[26px] text-ink">What stands out</h2>
          <ul className="mt-2 space-y-2">{(free ? res.observations.slice(0, 2) : res.observations).map((o) => <li key={o} className="border-l-2 border-lavender pl-3 text-[15px] leading-relaxed text-ink">{o}</li>)}</ul>

          <h2 className="mt-7 font-display text-[26px] text-ink">Ways you could respond</h2>
          <div className="mt-3 space-y-2">
            {res.responses.map((r, i) => {
              const locked = free && i > 1;
              return (
                <div key={r.tone} className={cx('rounded-[20px] border border-line bg-ivory-50 p-4', locked && 'opacity-60')}>
                  <div className="flex items-center justify-between"><span className="rounded-full bg-lavender-100 px-2.5 py-0.5 text-[12px] font-medium text-plum">{r.tone}</span>
                    {!locked && <button onClick={() => copy(r.text)} className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-[13px] text-ink-mute hover:bg-ivory-200">{copied === r.text ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}</button>}
                  </div>
                  <p className={cx('mt-2 text-[15px] leading-relaxed text-ink', locked && 'select-none blur-[3px]')} aria-hidden={locked}>“{r.text}”</p>
                  {locked && <button onClick={() => open({ kind: 'paywall', reason: 'All response tones are included with Premium.' })} className="mt-2 inline-flex items-center gap-1 text-[13px] text-plum"><Lock size={12} /> Premium</button>}
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-[26px] amber-card p-5 text-ivory">
            <h2 className="font-display text-[26px] leading-tight">Rehearse it before it’s real</h2>
            <p className="mt-1 text-[14px] text-ivory/75">We’ve turned your situation into a practice scenario with a matching character.</p>
            <Button className="mt-4 w-full !bg-ivory !text-ink !shadow-none" onClick={rehearse}><Play size={16} fill="currentColor" /> Build my rehearsal</Button>
            {state.tier !== 'elite' && <p className="mt-2 text-center text-[12px] text-ivory/60">First custom scenario free · then Elite</p>}
          </div>
        </div>
      )}
    </div>
  );
}
