import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ChevronRight, Info, Lock } from 'lucide-react';
import { useNav } from '../state/nav';
import { useStore } from '../state/store';
import { MENTORS, mentorById, type Mentor } from '../data/mentors';
import { MENTOR_TURN_LIMIT, mentorReply } from '../services/mentors/mockMentor';
import { Button, Header, SimBadge, TierTag } from '../components/ui';
import { cx } from '../lib/util';

const RANK = { free: 0, premium: 1, elite: 2 } as const;

export function MentorMark({ m, size = 48 }: { m: Mentor; size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full border-2 border-cta/80 font-display text-cta" style={{ width: size, height: size, fontSize: size * 0.36, background: `radial-gradient(circle at 35% 30%, ${m.color[0]}, ${m.color[1]})` }} aria-hidden>{m.initials}</span>
  );
}

export function Mentors({ goalId }: { goalId?: string }) {
  const { state } = useStore();
  const { back, open } = useNav();
  const row = (m: Mentor) => {
    const locked = RANK[state.tier] < RANK[m.tier];
    return (
      <li key={m.id}>
        <button
          onClick={() => (locked ? open({ kind: 'paywall', reason: m.tier === 'elite' ? 'Historical voices are part of Elite.' : 'Premium unlocks every mentor archetype.' }) : open({ kind: 'mentorChat', mentorId: m.id, goalId }))}
          className="glass flex w-full items-center gap-3 rounded-[22px] border border-white/10 p-4 text-left"
        >
          <MentorMark m={m} />
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2 text-[16px] font-semibold text-ink">{m.name}{locked && m.tier !== 'free' && <TierTag tier={m.tier} />}</span>
            <span className="block text-[13px] text-ink-mute">{m.tagline}</span>
          </span>
          {locked ? <Lock size={16} className="text-ink-mute" aria-label="Locked" /> : <ChevronRight size={18} className="text-ink-mute" aria-hidden />}
        </button>
      </li>
    );
  };
  return (
    <div className="h-full overflow-y-auto bg-ivory pb-10">
      <Header onBack={back} title="Mentors" />
      <div className="px-5">
        <h1 className="font-display text-[32px] leading-tight text-ink">Talk it through</h1>
        <p className="mt-2 text-[15px] text-ink-mute">Short conversations for when you’re stuck. Each one ends with a concrete next step.</p>
        <SimBadge className="mt-3">Simulated AI characters</SimBadge>
        <h2 className="mt-6 text-[13px] font-semibold uppercase tracking-wide text-ink-mute">Archetypes</h2>
        <ul className="mt-2 space-y-2">{MENTORS.filter((m) => m.kind === 'archetype').map(row)}</ul>
        <h2 className="mt-6 text-[13px] font-semibold uppercase tracking-wide text-ink-mute">Historical voices</h2>
        <ul className="mt-2 space-y-2">{MENTORS.filter((m) => m.kind === 'historical').map(row)}</ul>
        <p className="mt-4 flex gap-2 text-[13px] text-ink-faint"><Info size={14} className="mt-0.5 shrink-0" aria-hidden />Historical voices are an AI simulation inspired by their published writings. Ideas are paraphrased with their source; they are not real quotes or the views of any living person. We don’t simulate living people or celebrities.</p>
      </div>
    </div>
  );
}

interface Msg { from: 'me' | 'mentor'; text: string }

export function MentorChat({ mentorId, goalId }: { mentorId: string; goalId?: string }) {
  const { state } = useStore();
  const { back, open } = useNav();
  const m = mentorById(mentorId);
  const goal = goalId ? state.goals.find((g) => g.id === goalId) : state.goals.find((g) => g.status === 'active');
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'mentor', text: m.opener }]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const turns = msgs.filter((x) => x.from === 'me').length;
  const over = turns >= MENTOR_TURN_LIMIT;
  // Scroll only the message list: scrollIntoView would also shift the phone frame.
  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' }); }, [msgs, typing]);

  const send = () => {
    const t = text.trim();
    if (!t || typing || over) return;
    setMsgs((x) => [...x, { from: 'me', text: t }]);
    setText('');
    setTyping(true);
    setTimeout(() => { setMsgs((x) => [...x, { from: 'mentor', text: mentorReply(m, t, goal, turns) }]); setTyping(false); }, 900);
  };

  return (
    <div className="flex h-full flex-col bg-ivory">
      <Header onBack={back} title={m.name} sub={m.kind === 'historical' ? 'AI simulation inspired by their writings' : 'Mentor archetype · simulated'} />
      {goal && <div className="mx-4 rounded-2xl bg-plum/10 px-3 py-2 text-[13px] text-ink-soft ring-1 ring-plum/25">Talking about: <span className="font-medium text-ink">{goal.title}</span></div>}
      <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
        {msgs.map((x, i) => (
          <div key={i} className={cx('flex items-end gap-2', x.from === 'me' && 'justify-end')}>
            {x.from === 'mentor' && <MentorMark m={m} size={30} />}
            <p className={cx('max-w-[78%] rounded-[20px] px-4 py-2.5 text-[15px] leading-snug', x.from === 'me' ? 'rounded-br-md bg-cta text-cta-ink' : 'glass rounded-bl-md border border-white/10 text-ink')}>{x.text}</p>
          </div>
        ))}
        {typing && <div className="flex items-center gap-2"><MentorMark m={m} size={30} /><span className="glass rounded-[20px] border border-white/10 px-4 py-3 text-ink-mute">…</span></div>}
        {over && (
          <div className="glass rounded-[22px] border border-white/10 p-4 text-center">
            <p className="text-[15px] text-ink">That’s a good place to stop talking and start doing.</p>
            {goal && <Button className="mt-3 w-full" onClick={() => open({ kind: 'goal', id: goal.id })}>Back to your goal</Button>}
          </div>
        )}
      </div>
      <div className="flex items-end gap-2 border-t border-white/5 px-3 pb-6 pt-3">
        <label htmlFor="mentor-input" className="sr-only">Message {m.name}</label>
        <textarea id="mentor-input" rows={1} value={text} disabled={over} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} placeholder={over ? 'Conversation ended' : 'What’s on your mind?'} className="max-h-28 min-h-[46px] flex-1 resize-none rounded-[22px] border border-line bg-ivory-200 px-4 py-3 text-[16px] text-ink outline-none focus:border-plum" />
        <button onClick={send} disabled={!text.trim() || typing || over} aria-label="Send" className="grid h-[46px] w-[46px] place-items-center rounded-full bg-cta text-cta-ink disabled:opacity-40"><ArrowUp size={20} /></button>
      </div>
      <p className="px-4 pb-3 text-center text-[11px] text-ink-faint tnum">{Math.max(0, MENTOR_TURN_LIMIT - turns)} messages left · Not therapy or professional advice</p>
    </div>
  );
}
