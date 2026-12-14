import { useState } from 'react';
import { Check, Loader2, ShieldCheck } from 'lucide-react';
import { PLANS } from '../data/plans';
import type { Tier } from '../types';
import { billing } from '../services';
import { useStore } from '../state/store';
import { Button, SimBadge } from '../components/ui';
import { cx } from '../lib/util';

/**
 * Honest paywall: monthly prices up front, no pre-ticked upsells, no countdowns,
 * and a free option that is as visible as the paid ones.
 */
export function PlanPicker({ reason, onDone, initial = 'premium' }: { reason?: string; onDone: () => void; initial?: Tier }) {
  const { state, dispatch } = useStore();
  const [pick, setPick] = useState<Tier>(state.tier !== 'free' ? state.tier : initial);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const plan = PLANS.find((p) => p.id === pick)!;

  async function confirm() {
    if (pick === 'free') {
      dispatch({ type: 'tier', tier: 'free' });
      onDone();
      return;
    }
    setBusy(true);
    const r = await billing.checkout(pick);
    dispatch({ type: 'tier', tier: r.tier, renewsOn: r.renewsOn });
    setBusy(false);
    setDone(`${plan.name} is active. It renews on ${r.renewsOn} at ${plan.price}${plan.per}.`);
  }

  if (done) {
    return (
      <div className="animate-rise py-6 text-center">
        <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-sage-100 text-sage-700"><Check size={30} /></div>
        <h2 className="font-display text-[34px] leading-tight text-ink">Welcome to {plan.name}</h2>
        <p className="mx-auto mt-2 max-w-[300px] text-[15px] text-ink-mute">{done}</p>
        <p className="mx-auto mt-2 max-w-[300px] text-[13px] text-ink-faint">Simulated checkout. No payment was taken.</p>
        <Button className="mt-8 w-full" size="lg" onClick={onDone}>Continue</Button>
      </div>
    );
  }

  return (
    <div>
      {reason && <p className="mb-4 rounded-2xl bg-lavender-50 px-4 py-3 text-[14px] text-plum">{reason}</p>}
      <div role="radiogroup" aria-label="Choose a plan" className="space-y-3">
        {PLANS.map((p) => (
          <button key={p.id} role="radio" aria-checked={pick === p.id} onClick={() => setPick(p.id)} className={cx('w-full rounded-xl3 border-2 p-4 text-left transition', pick === p.id ? 'border-plum bg-ivory-50 shadow-soft' : 'border-transparent bg-ivory-200/70 hover:border-line')}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-[17px] font-medium text-ink">{p.name}{p.id === 'premium' && <span className="rounded-full bg-sage-100 px-2 py-0.5 text-[12px] font-medium text-sage-700">Most chosen</span>}{state.tier === p.id && <span className="text-[12px] text-ink-mute">Current</span>}</div>
                <div className="text-[13px] text-ink-mute">{p.note}</div>
              </div>
              <div className="text-right"><span className="font-display text-[28px] leading-none text-ink">{p.price}</span><span className="text-[13px] text-ink-mute">{p.per}</span></div>
            </div>
            {pick === p.id && (
              <ul className="mt-3 space-y-1.5 border-t border-line pt-3">
                {p.features.map((f) => <li key={f} className="flex gap-2 text-[14px] text-ink-soft"><Check size={16} className="mt-0.5 shrink-0 text-sage-700" aria-hidden />{f}</li>)}
              </ul>
            )}
          </button>
        ))}
      </div>
      <Button size="lg" className="mt-5 w-full" onClick={confirm} disabled={busy}>
        {busy ? <><Loader2 size={18} className="animate-spin" /> Confirming…</> : pick === 'free' ? 'Continue with Free' : `Subscribe to ${plan.name} · ${plan.price}${plan.per}`}
      </Button>
      {pick !== 'free' && <Button variant="ghost" className="mt-1 w-full" onClick={() => { dispatch({ type: 'tier', tier: state.tier }); onDone(); }}>Not now, keep {state.tier === 'free' ? 'Free' : 'my plan'}</Button>}
      <div className="mt-4 space-y-2 rounded-2xl bg-ivory-200/60 p-4 text-[13px] leading-relaxed text-ink-mute">
        <p className="flex gap-2"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-sage-700" aria-hidden />Billed monthly at the price shown, plus any local tax. Renews automatically each month until you cancel.</p>
        <p>Cancel anytime from Profile › Subscription in two taps. You keep access until the end of the period you paid for. No cancellation fees.</p>
        <p>Voice minutes are subject to fair-use limits shown above. Scores are educational feedback, not psychological assessments.</p>
        <div className="pt-1"><SimBadge>Prototype: checkout is simulated, no card needed</SimBadge></div>
      </div>
    </div>
  );
}
