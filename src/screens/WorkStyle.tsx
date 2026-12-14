import { useState } from 'react';
import { Info } from 'lucide-react';
import { useNav } from '../state/nav';
import { useStore } from '../state/store';
import { Button, Header } from '../components/ui';
import { cx } from '../lib/util';
import type { WorkStyle as WS } from '../types';

type Dim = 'directness' | 'sociability' | 'planning' | 'processing';
/** Two short items per dimension, one reversed. Loosely inspired by Big Five facets; not a validated instrument. */
const ITEMS: { dim: Dim; text: string; rev?: boolean }[] = [
  { dim: 'directness', text: 'I’d rather say the hard thing plainly than hint at it.' },
  { dim: 'directness', text: 'I soften feedback a lot so nobody feels uncomfortable.', rev: true },
  { dim: 'sociability', text: 'Talking with new people gives me energy.' },
  { dim: 'sociability', text: 'After a busy social day I need a lot of quiet time.', rev: true },
  { dim: 'planning', text: 'I like to plan what I’ll say before an important conversation.' },
  { dim: 'planning', text: 'I usually just go with the flow in conversations.', rev: true },
  { dim: 'processing', text: 'I can respond well in the moment, even when surprised.' },
  { dim: 'processing', text: 'I often think of the right reply hours later.', rev: true },
];
const SCALE = ['Not like me', 'A little', 'Somewhat', 'Mostly', 'Very like me'];
const DIMS: { key: Dim; low: string; high: string; title: string }[] = [
  { key: 'directness', title: 'How you raise things', low: 'Diplomatic', high: 'Direct' },
  { key: 'sociability', title: 'Social energy', low: 'Reserved', high: 'Outgoing' },
  { key: 'planning', title: 'Preparation', low: 'Improvise', high: 'Plan ahead' },
  { key: 'processing', title: 'Thinking speed', low: 'Need time', high: 'Quick replies' },
];

function score(ans: number[]): Omit<WS, 'answeredAt'> {
  const out = {} as Omit<WS, 'answeredAt'>;
  for (const d of DIMS) {
    const vals = ITEMS.map((it, i) => (it.dim === d.key ? (it.rev ? 4 - ans[i] : ans[i]) : null)).filter((v): v is number => v !== null);
    out[d.key] = Math.round((vals.reduce((a, b) => a + b, 0) / (vals.length * 4)) * 100);
  }
  return out;
}

export function WorkStyle() {
  const { state, dispatch } = useStore();
  const { back } = useNav();
  const [ans, setAns] = useState<number[]>(() => ITEMS.map(() => -1));
  const [edit, setEdit] = useState(!state.workStyle);
  const [vals, setVals] = useState<Omit<WS, 'answeredAt'> | null>(state.workStyle ?? null);
  const done = ans.every((a) => a >= 0);

  return (
    <div className="h-full overflow-y-auto bg-ivory pb-10">
      <Header onBack={back} title="Working style" />
      <div className="px-5">
        <h1 className="font-display text-[30px] leading-tight text-ink">How you like to communicate</h1>
        <p className="mt-3 flex gap-2 rounded-2xl bg-white/5 p-3 text-[13px] text-ink-mute ring-1 ring-white/10"><Info size={15} className="mt-0.5 shrink-0" aria-hidden />These are preferences, not a personality type, and this isn’t a validated assessment. We use them only to tune tips. You can change them any time.</p>

        {edit ? (
          <>
            <ol className="mt-6 space-y-5">
              {ITEMS.map((it, i) => (
                <li key={i}>
                  <fieldset>
                    <legend className="text-[16px] text-ink">{it.text}</legend>
                    <div className="mt-2 grid grid-cols-5 gap-1.5">
                      {SCALE.map((s, v) => (
                        <button key={v} onClick={() => setAns((a) => a.map((x, j) => (j === i ? v : x)))} aria-pressed={ans[i] === v} className={cx('rounded-xl px-1 py-2 text-[11px] leading-tight ring-1 transition', ans[i] === v ? 'bg-plum text-ivory ring-plum' : 'bg-white/5 text-ink-soft ring-white/10')}>{s}</button>
                      ))}
                    </div>
                  </fieldset>
                </li>
              ))}
            </ol>
            <Button size="lg" className="mt-8 w-full" disabled={!done} onClick={() => { const v = score(ans); setVals(v); dispatch({ type: 'workStyle', value: { ...v, answeredAt: Date.now() } }); setEdit(false); }}>See my preferences</Button>
          </>
        ) : vals && (
          <>
            <div className="mt-6 space-y-5">
              {DIMS.map((d) => (
                <div key={d.key}>
                  <label htmlFor={`ws-${d.key}`} className="text-[15px] font-medium text-ink">{d.title}</label>
                  <input id={`ws-${d.key}`} type="range" min={0} max={100} value={vals[d.key]} onChange={(e) => setVals({ ...vals, [d.key]: +e.target.value })} onPointerUp={() => dispatch({ type: 'workStyle', value: { ...vals, answeredAt: Date.now() } })} onKeyUp={() => dispatch({ type: 'workStyle', value: { ...vals, answeredAt: Date.now() } })} className="mt-2 w-full accent-[#FF920F]" aria-valuetext={`${vals[d.key] < 45 ? d.low : vals[d.key] > 55 ? d.high : 'In between'}`} />
                  <div className="flex justify-between text-[12px] text-ink-mute"><span>{d.low}</span><span>{d.high}</span></div>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[14px] text-ink-soft">Drag a slider if it doesn’t feel right. Tips on your goals and in practice use these.</p>
            <Button variant="secondary" className="mt-4 w-full" onClick={() => { setAns(ITEMS.map(() => -1)); setEdit(true); }}>Retake the questions</Button>
          </>
        )}
      </div>
    </div>
  );
}
