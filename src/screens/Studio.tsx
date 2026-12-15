import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Flag, Lightbulb, Mic, Pause, Play, RotateCcw, Square, Volume2, X } from 'lucide-react';
import { scenarioById } from '../data/scenarios';
import { charById } from '../data/characters';
import { Avatar } from '../components/Avatar';
import { Button, IconButton, SimBadge } from '../components/ui';
import { useNav } from '../state/nav';
import { useStore, extraScenarios } from '../state/store';
import { ai, voice } from '../services';
import { stepsFor } from '../services/ai/mockEngine';
import type { Mood } from '../services/ai/types';
import type { ChatMsg, Difficulty, SessionRecord } from '../types';
import { cx, localDate, uid } from '../lib/util';

const MOOD: Record<Mood, { label: string; color: string }> = {
  receptive: { label: 'Receptive', color: '#4CC27F' },
  neutral: { label: 'Neutral', color: '#8F7361' },
  guarded: { label: 'Guarded', color: '#FF7A59' },
  defensive: { label: 'Defensive', color: '#FF5A3C' },
};
const FLAG_LABEL: Record<string, [string, boolean]> = {
  iStatement: ['“I” statement', true], acknowledged: ['Acknowledged them', true], concrete: ['Specific ask', true], clearNo: ['Clear no', true], question: ['Open question', true],
  apology: ['Apology', false], overApology: ['Repeated apology', false], hedging: ['Softeners', false], heated: ['Heated wording', false], intensity: ['Intensity', false], tooShort: ['Very short', false], rambling: ['Long', false],
};

export function Studio({ id, difficulty, mode: initialMode, goalId, stepId }: { id: string; difficulty: Difficulty; mode: 'text' | 'voice'; goalId?: string; stepId?: string }) {
  const { state, dispatch } = useStore();
  const { back, replace } = useNav();
  const sc = scenarioById(id, extraScenarios(state))!;
  const ch = charById(sc.characterId);
  const total = stepsFor(difficulty).length;
  const [mode, setMode] = useState(initialMode);
  const [msgs, setMsgs] = useState<ChatMsg[]>(() => [{ id: uid(), from: 'character', text: sc.opener }]);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [mood, setMood] = useState<Mood>('neutral');
  const [done, setDone] = useState<null | 'resolved' | 'partial' | 'stalled'>(null);
  const [paused, setPaused] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcribed, setTranscribed] = useState(false);
  const [started] = useState(Date.now());
  const scroller = useRef<HTMLDivElement>(null);
  const draftIdx = useRef(0);
  const userCount = msgs.filter((m) => m.from === 'user').length;
  const lastAnalysis = [...msgs].reverse().find((m) => m.analysis)?.analysis;
  const hints = state.profile.hints;

  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' }); }, [msgs, typing, done]);
  useEffect(() => () => voice.stop(), []);
  useEffect(() => { if (mode === 'voice') voice.speak(sc.opener, ch.voice); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function send(text: string) {
    const t = text.trim();
    if (!t || typing || done || paused) return;
    const ctxBase = { scenario: sc, difficulty, history: msgs };
    const analysis = ai.engine.analyzeTurn(t, ctxBase);
    const userMsg: ChatMsg = { id: uid(), from: 'user', text: t, analysis };
    const history = [...msgs, userMsg];
    setMsgs(history);
    setDraft('');
    setTranscribed(false);
    setTyping(true);
    const reply = await ai.engine.respond({ scenario: sc, difficulty, history }, analysis);
    setTyping(false);
    setMood(reply.mood);
    const next: ChatMsg[] = [...history, { id: uid(), from: 'character', text: reply.text }];
    if (reply.done && reply.outcome) {
      next.push({ id: uid(), from: 'system', text: sc.closers[reply.outcome] });
      setDone(reply.outcome);
    }
    setMsgs(next);
    if (mode === 'voice') voice.speak(reply.text, ch.voice);
  }

  function finish() {
    voice.stop();
    const ctx = { scenario: sc, difficulty, history: msgs };
    const fb = ai.engine.feedback(ctx);
    const session: SessionRecord = {
      id: uid(), scenarioId: sc.id, title: sc.title, path: sc.path, date: localDate(), ts: Date.now(), difficulty,
      minutes: Math.max(1, Math.round((Date.now() - started) / 60000)), scores: fb.scores, overall: fb.overall, outcome: done ?? fb.outcome, transcript: msgs, goalId, stepId,
    };
    dispatch({ type: 'record', session });
    replace({ kind: 'results', session, feedback: { ...fb, outcome: done ?? fb.outcome } });
  }

  function restart() {
    voice.stop();
    setMsgs([{ id: uid(), from: 'character', text: sc.opener }]);
    setDone(null); setMood('neutral'); setDraft(''); setPaused(false); setTyping(false);
  }

  function listen() {
    if (listening) return;
    setListening(true);
    setTimeout(() => {
      setListening(false);
      setDraft(sc.voiceDrafts[draftIdx.current % sc.voiceDrafts.length]);
      draftIdx.current++;
      setTranscribed(true);
    }, 2200);
  }

  const hintText = lastAnalysis?.nudge && userCount > 0 ? lastAnalysis.nudge : sc.hints[Math.min(userCount, sc.hints.length - 1)];

  return (
    <div className="relative flex h-full flex-col bg-ivory">
      {/* Top bar */}
      <div className="flex items-center gap-2 border-b border-line/60 bg-ivory-50 px-2 py-2">
        <IconButton label="Leave session" onClick={() => (userCount && !done ? setConfirmExit(true) : back())}><X size={20} /></IconButton>
        <Avatar spec={ch.avatar} size={40} />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-[15px] font-medium text-ink">{ch.name}</div>
          <div className="flex items-center gap-1.5 text-[12px] text-ink-mute" aria-live="polite">
            <span className="h-2 w-2 rounded-full transition-colors" style={{ background: MOOD[mood].color }} aria-hidden />
            {typing ? 'typing…' : `${MOOD[mood].label} · ${difficulty}`}
          </div>
        </div>
        <IconButton label="Pause" onClick={() => setPaused(true)}><Pause size={18} /></IconButton>
      </div>
      <div className="flex items-center gap-3 bg-ivory-50 px-4 pb-2.5">
        <div className="flex flex-1 gap-1" aria-label={`Exchange ${Math.min(userCount + 1, total)} of ${total}`}>
          {Array.from({ length: total }, (_, i) => <span key={i} className={cx('h-1 flex-1 rounded-full', i < userCount ? 'bg-plum' : i === userCount && !done ? 'bg-plum-300' : 'bg-line')} />)}
        </div>
        <SimBadge>Simulated</SimBadge>
      </div>

      {/* Conversation */}
      <div ref={scroller} className="flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
        <div className="mx-auto mb-5 max-w-[92%] rounded-[20px] border border-line bg-ivory-50/60 p-4 text-center">
          <div className="text-[12px] font-medium text-ink-mute">Scene</div>
          <p className="mt-1 text-[14px] leading-relaxed text-ink-soft">{sc.situation}</p>
          <p className="mt-2 text-[13px] text-plum"><span className="font-medium">Objective:</span> {sc.objective}</p>
        </div>
        <div className="space-y-3">
          {msgs.map((m) => m.from === 'character' ? (
            <div key={m.id} className="flex animate-rise items-end gap-2">
              <Avatar spec={ch.avatar} size={30} />
              <div className="max-w-[78%] rounded-[20px] rounded-bl-md bg-ivory-50 px-4 py-3 text-[15px] leading-relaxed text-ink shadow-soft">
                {m.text}
                <button aria-label="Play this line aloud" onClick={() => voice.speak(m.text, ch.voice)} className="-mb-1 ml-1 inline-grid h-7 w-7 translate-y-1 place-items-center rounded-full text-ink-faint hover:bg-ivory-200 hover:text-plum"><Volume2 size={14} /></button>
              </div>
            </div>
          ) : m.from === 'user' ? (
            <div key={m.id} className="flex animate-rise flex-col items-end">
              <div className="max-w-[82%] rounded-[20px] rounded-br-md amber-card px-4 py-3 text-[15px] font-medium leading-relaxed text-ivory">{m.text}</div>
              {hints && m.analysis && m.analysis.flags.length > 0 && (
                <div className="mt-1.5 flex max-w-[86%] flex-wrap justify-end gap-1">
                  {m.analysis.flags.filter((f) => FLAG_LABEL[f]).slice(0, 4).map((f) => (
                    <span key={f} className={cx('rounded-full px-2 py-0.5 text-[12px]', FLAG_LABEL[f][1] ? 'bg-sage-100 text-sage-700' : 'bg-clay-50 text-clay-500')}>{FLAG_LABEL[f][0]}</span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div key={m.id} className="animate-rise rounded-[20px] bg-plum-50 p-4 text-center text-[14px] leading-relaxed text-plum">{m.text}</div>
          ))}
          {typing && (
            <div className="flex items-end gap-2">
              <Avatar spec={ch.avatar} size={30} />
              <div className="flex gap-1 rounded-[20px] rounded-bl-md bg-ivory-50 px-4 py-4 shadow-soft" aria-label={`${ch.name} is typing`}>
                {[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 animate-dot rounded-full bg-ink-faint" style={{ animationDelay: `${i * 0.18}s` }} />)}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Composer */}
      <div className="border-t border-line/60 bg-ivory-50 px-4 pb-4 pt-3">
        {done ? (
          <div className="animate-rise">
            <Button size="lg" className="w-full" onClick={finish}>See your feedback</Button>
            <Button variant="ghost" className="mt-1 w-full" onClick={restart}><RotateCcw size={16} /> Replay from the start</Button>
          </div>
        ) : (
          <>
            {hints && hintText && (
              <div className="mb-3 flex gap-2 rounded-2xl bg-lavender-50 px-3 py-2.5 text-[13px] leading-snug text-plum">
                <Lightbulb size={16} className="mt-px shrink-0" aria-hidden /> <span>{hintText}</span>
              </div>
            )}
            {mode === 'voice' && !draft && !transcribed ? (
              <div className="flex flex-col items-center py-1">
                <button onClick={listen} aria-label={listening ? 'Listening' : 'Tap to speak'} className={cx('grid h-20 w-20 place-items-center rounded-full border-2 border-plum-500 bg-burnt text-ink glow transition', listening && 'animate-breathe')} disabled={typing}>
                  {listening ? <div className="flex h-8 items-center gap-1" aria-hidden>{[0, 1, 2, 3, 4].map((i) => <span key={i} className="h-full w-1 origin-center animate-wave rounded-full bg-ink" style={{ animationDelay: `${i * 0.12}s` }} />)}</div> : <Mic size={30} />}
                </button>
                <p className="mt-2 text-[13px] text-ink-mute">{listening ? 'Listening…' : 'Tap to speak'}</p>
                <p className="mt-1 text-center text-[12px] text-ink-faint">Voice preview: speech-to-text is simulated with a sample reply you can edit.</p>
              </div>
            ) : (
              <div>
                {transcribed && <div className="mb-1.5 text-[12px] text-ink-mute">Simulated transcript. Edit it before sending.</div>}
                <div className="flex items-end gap-2">
                  <label htmlFor="studio-input" className="sr-only">Your reply</label>
                  <textarea id="studio-input" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(draft); } }} rows={draft.length > 80 ? 3 : 1} placeholder={`Reply to ${ch.name.split(' ')[0]}…`} className="max-h-36 min-h-[48px] flex-1 resize-none rounded-[22px] border border-white/10 bg-ivory-200 px-4 py-3 text-[16px] leading-snug text-ink outline-none placeholder:text-ink-faint focus:border-plum" disabled={typing} />
                  <button onClick={() => send(draft)} disabled={!draft.trim() || typing} aria-label="Send" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ink text-ivory transition disabled:opacity-30"><ArrowUp size={20} /></button>
                </div>
              </div>
            )}
            <div className="mt-2 flex items-center justify-between text-[13px]">
              <button className="inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-ink-mute hover:text-plum" onClick={() => { setMode(mode === 'text' ? 'voice' : 'text'); setDraft(''); setTranscribed(false); }} disabled={state.tier === 'free' && mode === 'text'} title={state.tier === 'free' ? 'Voice is a Premium feature' : undefined}>
                {mode === 'text' ? <><Mic size={14} /> Switch to voice</> : <>Type instead</>}
              </button>
              {userCount > 0 && <button className="inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-ink-mute hover:text-plum" onClick={finish}><Flag size={14} /> Finish now</button>}
            </div>
          </>
        )}
      </div>

      {paused && (
        <div className="absolute inset-0 z-40 grid animate-fade place-items-center bg-ivory/90 p-8 text-center text-ink backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Session paused">
          <div className="w-full">
            <h2 className="font-display text-[40px] leading-none">Paused</h2>
            <p className="mt-3 text-[15px] text-ink-soft">Take a breath. In real conversations, a pause is often the most powerful move.</p>
            <div className="mt-8 space-y-2">
              <Button size="lg" className="w-full " onClick={() => setPaused(false)} autoFocus><Play size={16} fill="currentColor" /> Resume</Button>
              <Button size="lg" variant="ghost" className="w-full !text-ink hover:!bg-white/10" onClick={restart}><RotateCcw size={16} /> Restart scenario</Button>
              {userCount > 0 && <Button size="lg" variant="ghost" className="w-full !text-ink hover:!bg-white/10" onClick={finish}><Square size={14} /> Finish and get feedback</Button>}
            </div>
          </div>
        </div>
      )}
      {confirmExit && (
        <div className="absolute inset-0 z-40 flex items-end bg-ink/40" role="dialog" aria-modal="true" aria-label="Leave session?">
          <div className="w-full animate-rise rounded-t-[28px] bg-ivory-50 p-6">
            <h2 className="font-display text-[28px] text-ink">Leave this session?</h2>
            <p className="mt-1 text-[15px] text-ink-mute">You can finish now to get feedback on what you’ve said so far, or leave without saving.</p>
            <Button size="lg" className="mt-5 w-full" onClick={finish}>Finish and get feedback</Button>
            <Button size="lg" variant="secondary" className="mt-2 w-full" onClick={() => { voice.stop(); back(); }}>Leave without saving</Button>
            <Button variant="ghost" className="mt-1 w-full" onClick={() => setConfirmExit(false)}>Keep practising</Button>
          </div>
        </div>
      )}
    </div>
  );
}
