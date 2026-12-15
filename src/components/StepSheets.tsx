import { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import type { ConversationStep } from '../types';
import { Button, Chip, Sheet } from './ui';
import { useStore } from '../state/store';
import { addDays, localDate } from '../lib/util';

/** Schedule the real conversation for a goal step. Reminders are stored; delivery is simulated. */
export function ScheduleSheet({ goalId, step, open, onClose }: { goalId: string; step: ConversationStep; open: boolean; onClose: () => void }) {
  const { dispatch } = useStore();
  const [date, setDate] = useState(step.dueDate ?? localDate(addDays(new Date(), 2)));
  const quick = [1, 2, 7].map((n) => ({ n, d: localDate(addDays(new Date(), n)), label: n === 1 ? 'Tomorrow' : n === 7 ? 'Next week' : 'In 2 days' }));
  return (
    <Sheet open={open} onClose={onClose} title="When will you have it?">
      <p className="text-[15px] text-ink-soft">“{step.title}”{step.counterpart.name ? ` with ${step.counterpart.name}` : ''}. Picking a date makes it far more likely to happen.</p>
      <div className="mt-4 flex flex-wrap gap-2">{quick.map((q) => <Chip key={q.n} active={date === q.d} onClick={() => setDate(q.d)}>{q.label}</Chip>)}</div>
      <label htmlFor="sched-date" className="mt-4 block text-[13px] text-ink-mute">Or choose a date</label>
      <div className="relative mt-1">
        <CalendarDays size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-plum" aria-hidden />
        <input id="sched-date" type="date" min={localDate()} value={date} onChange={(e) => setDate(e.target.value)} className="h-12 w-full rounded-2xl border border-line bg-ivory-200 pl-11 pr-3 text-[16px] text-ink [color-scheme:dark]" />
      </div>
      <Button size="lg" className="mt-5 w-full" onClick={() => { dispatch({ type: 'updateStep', goalId, stepId: step.id, patch: { dueDate: date, status: 'scheduled' } }); onClose(); }}>Schedule it</Button>
      <p className="mt-2 text-center text-[12px] text-ink-faint">Prototype: the reminder is saved but not delivered.</p>
    </Sheet>
  );
}

const RESULTS = [
  { v: 'well', label: 'It went well' },
  { v: 'partly', label: 'Partly' },
  { v: 'not-yet', label: 'Didn’t happen yet' },
] as const;

/** Log how the real conversation went. "Well" or "partly" completes the step. */
export function OutcomeSheet({ goalId, step, open, onClose, onLogged }: { goalId: string; step: ConversationStep; open: boolean; onClose: () => void; onLogged?: (r: 'well' | 'partly' | 'not-yet') => void }) {
  const { dispatch } = useStore();
  const [result, setResult] = useState<'well' | 'partly' | 'not-yet'>('well');
  const [note, setNote] = useState('');
  function save() {
    const done = result !== 'not-yet';
    dispatch({ type: 'updateStep', goalId, stepId: step.id, patch: { realOutcome: { result, note: note.trim() || undefined, date: localDate() }, status: done ? 'done' : step.dueDate ? 'scheduled' : 'rehearsed' } });
    onLogged?.(result);
    onClose();
  }
  return (
    <Sheet open={open} onClose={onClose} title="How did it go?">
      <p className="text-[15px] text-ink-soft">The real conversation: “{step.title}”.</p>
      <div className="mt-4 grid gap-2" role="radiogroup" aria-label="Outcome">
        {RESULTS.map((r) => (
          <button key={r.v} role="radio" aria-checked={result === r.v} onClick={() => setResult(r.v)} className={`h-12 rounded-2xl border px-4 text-left text-[15px] transition ${result === r.v ? 'border-plum bg-plum/15 text-ink' : 'border-line text-ink-soft'}`}>{r.label}</button>
        ))}
      </div>
      <label htmlFor="out-note" className="mt-4 block text-[13px] text-ink-mute">One line for future you (optional)</label>
      <textarea id="out-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. She agreed to review it in March" className="mt-1 w-full resize-none rounded-2xl border border-line bg-ivory-200 p-3 text-[16px] text-ink outline-none placeholder:text-ink-faint focus:border-plum" />
      <Button size="lg" className="mt-4 w-full" onClick={save}>Save</Button>
    </Sheet>
  );
}
