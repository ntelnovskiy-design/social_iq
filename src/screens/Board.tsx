import { useRef, useState } from 'react';
import { Download, Loader2, Plus, RotateCcw, RotateCw, Sparkles, Trash2, ZoomIn, ZoomOut } from 'lucide-react';
import { useNav } from '../state/nav';
import { stickersLeft, useStore } from '../state/store';
import { stickerGen, type StickerOption } from '../services/images/stickers';
import { STICKER_LIMIT } from '../data/plans';
import { artByKey, STICKER_PALETTES } from '../data/stickers';
import { StickerFace } from '../components/Sticker';
import { Button, Header, IconButton, Sheet, SimBadge } from '../components/ui';
import { cx, uid } from '../lib/util';
import type { Goal, Sticker } from '../types';

const BOARD_BG = 'radial-gradient(120% 80% at 50% 0%, #62290F 0%, #40190D 45%, #210C06 100%)';
const IDEAS = ['me on stage, confident', 'a signed offer letter', 'calm under pressure', 'a dinner with friends', 'my own studio'];

function isDone(g: Goal, st: Sticker) {
  return st.kind === 'milestone' && g.steps.find((s) => s.id === st.stepId)?.status === 'done';
}

/** Static preview of a board, used on goal cards and the goal screen. */
export function MiniBoard({ goal, height = 160 }: { goal: Goal; height?: number }) {
  return (
    <div className="relative w-full overflow-hidden" style={{ height, background: BOARD_BG }} aria-hidden>
      {height >= 150 && <div className="absolute inset-x-4 top-3 truncate font-display text-[15px] text-ink/80">{goal.woop.outcome || goal.title}</div>}
      {goal.stickers.map((s) => (
        <div key={s.id} className="absolute" style={{ left: `${s.x}%`, top: `${s.y}%`, transform: `translate(-50%,-50%) rotate(${s.rot}deg) scale(${s.scale * (height / 420)})` }}>
          <StickerFace art={s.art} label={s.label} palette={s.palette} size={110} muted={s.kind === 'milestone' && !isDone(goal, s)} done={isDone(goal, s)} />
        </div>
      ))}
    </div>
  );
}

export function Board({ goalId }: { goalId: string }) {
  const { state, dispatch } = useStore();
  const { back, open } = useNav();
  const g = state.goals.find((x) => x.id === goalId);
  const boardRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; dx: number; dy: number; moved: boolean } | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [flipped, setFlipped] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [opts, setOpts] = useState<StickerOption[] | null>(null);
  const [err, setErr] = useState('');
  const [exportUrl, setExportUrl] = useState<string | null>(null);
  if (!g) return <div className="h-full bg-ivory"><Header onBack={back} /><p className="p-6 text-ink-mute">This goal was deleted.</p></div>;

  const left = stickersLeft(state, STICKER_LIMIT[state.tier]);
  const selected = g.stickers.find((s) => s.id === sel);
  const upd = (id: string, patch: Partial<Sticker>) => dispatch({ type: 'updateSticker', goalId: g.id, id, patch });

  const pct = (e: React.PointerEvent) => {
    const r = boardRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };
  const onDown = (e: React.PointerEvent, s: Sticker) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const p = pct(e);
    drag.current = { id: s.id, dx: p.x - s.x, dy: p.y - s.y, moved: false };
    setSel(s.id);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const p = pct(e);
    const x = Math.max(6, Math.min(94, p.x - d.dx));
    const y = Math.max(8, Math.min(94, p.y - d.dy));
    const cur = g.stickers.find((s) => s.id === d.id)!;
    if (Math.abs(x - cur.x) + Math.abs(y - cur.y) > 0.6) { d.moved = true; upd(d.id, { x, y }); }
  };
  const onUp = (s: Sticker) => {
    if (drag.current && !drag.current.moved) setFlipped((f) => (f === s.id ? null : s.id));
    drag.current = null;
  };
  const nudge = (id: string, dx: number, dy: number) => { const s = g.stickers.find((k) => k.id === id)!; upd(id, { x: Math.max(6, Math.min(94, s.x + dx)), y: Math.max(8, Math.min(94, s.y + dy)) }); };

  const generate = async () => {
    if (!prompt.trim() || busy) return;
    setBusy(true); setErr(''); setOpts(null);
    const r = await stickerGen.generate(prompt);
    setBusy(false);
    if (r.ok) setOpts(r.options); else setErr(r.reason);
  };
  const place = (o: StickerOption) => {
    const n = g.stickers.length;
    const id = uid();
    dispatch({ type: 'addSticker', goalId: g.id, generated: true, sticker: { id, kind: 'generated', art: o.art, palette: o.palette, label: o.label, prompt, x: [50, 30, 70, 50][n % 4] + ((n * 7) % 9) - 4, y: [24, 22, 26, 56][n % 4] + ((n * 5) % 7) - 3, rot: ((n * 11) % 16) - 8, scale: 1 } });
    setAdding(false); setOpts(null); setPrompt(''); setSel(id);
  };

  /** Icon SVGs already rendered on the board, keyed by sticker id, as loadable images. */
  const iconImages = async () => {
    const out: Record<string, HTMLImageElement> = {};
    const nodes = boardRef.current?.querySelectorAll<HTMLElement>('[data-sticker-id]') ?? [];
    await Promise.all([...nodes].map((n) => new Promise<void>((res) => {
      const svg = n.querySelector('svg');
      if (!svg) return res();
      const markup = new XMLSerializer().serializeToString(svg).replace(/currentColor/g, '#FFF2E5');
      const img = new Image();
      img.onload = () => { out[n.dataset.stickerId!] = img; res(); };
      img.onerror = () => res();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
    })));
    return out;
  };

  const exportPng = async () => {
    const icons = await iconImages();
    const W = 1080, H = 1440, c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d')!;
    const grd = x.createRadialGradient(W / 2, 0, 50, W / 2, H * 0.3, H);
    grd.addColorStop(0, '#62290F'); grd.addColorStop(0.45, '#40190D'); grd.addColorStop(1, '#210C06');
    x.fillStyle = grd; x.fillRect(0, 0, W, H);
    const wrap = (text: string, maxW: number) => {
      const out: string[] = []; let line = '';
      for (const w of text.split(' ')) { const t = line ? `${line} ${w}` : w; if (x.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
      if (line) out.push(line);
      return out.slice(0, 2);
    };
    x.fillStyle = '#FFF5EA'; x.font = '650 60px Inter, sans-serif';
    const tl = wrap(g.title, W - 144); tl.forEach((l, i) => x.fillText(l, 72, 130 + i * 70));
    x.fillStyle = '#D9B5A0'; x.font = '400 32px Inter, sans-serif';
    wrap(g.woop.outcome || '', W - 144).forEach((l, i) => x.fillText(l, 72, 130 + tl.length * 70 + i * 42));
    for (const s of g.stickers) {
      const [a, b] = STICKER_PALETTES[(s.palette ?? 0) % STICKER_PALETTES.length];
      const cx0 = (s.x / 100) * W, cy0 = (s.y / 100) * H, r = 105 * s.scale;
      x.save(); x.translate(cx0, cy0); x.rotate((s.rot * Math.PI) / 180);
      x.globalAlpha = s.kind === 'milestone' && !isDone(g, s) ? 0.45 : 1;
      const sg = x.createRadialGradient(-r * 0.3, -r * 0.4, 5, 0, 0, r);
      sg.addColorStop(0, a); sg.addColorStop(1, b);
      x.beginPath(); x.arc(0, 0, r, 0, Math.PI * 2); x.fillStyle = sg; x.fill();
      x.lineWidth = 9; x.strokeStyle = '#FFF2E5'; x.stroke();
      if (icons[s.id]) x.drawImage(icons[s.id], -r * 0.48, -r * 0.48, r * 0.96, r * 0.96);
      x.fillStyle = '#FFF2E5'; x.font = '600 30px Inter, sans-serif'; x.textAlign = 'center';
      const label = s.label.length > 20 ? s.label.slice(0, 19) + '…' : s.label;
      const tw = x.measureText(label).width + 36;
      x.fillStyle = '#2B170E'; x.beginPath(); x.roundRect(-tw / 2, r - 12, tw, 50, 25); x.fill(); x.stroke();
      x.fillStyle = '#FFF5EA'; x.fillText(label, 0, r + 24);
      x.restore();
    }
    x.globalAlpha = 1; x.fillStyle = '#D9B5A0'; x.font = '400 26px Inter, sans-serif'; x.textAlign = 'left'; x.fillText('Social IQ · goal board', 72, H - 60);
    setExportUrl(c.toDataURL('image/png'));
  };

  return (
    <div className="flex h-full flex-col bg-ivory">
      <Header onBack={back} title="Goal board" sub={g.title} right={<IconButton label="Export board as image" onClick={exportPng}><Download size={19} /></IconButton>} />
      <div
        ref={boardRef}
        className="relative mx-3 flex-1 touch-none select-none overflow-hidden rounded-[28px] border border-white/10"
        style={{ background: BOARD_BG }}
        onPointerMove={onMove}
        onPointerDown={(e) => { if (e.target === e.currentTarget) { setSel(null); setFlipped(null); } }}
        aria-label="Goal board. Drag stickers to arrange them; tap a sticker to flip it."
      >
        <div className="pointer-events-none absolute inset-x-5 top-4">
          <div className="font-display text-[22px] leading-tight text-ink">{g.woop.outcome || g.title}</div>
          <div className="mt-1 text-[12px] text-ink-mute">Tap a sticker to see the obstacle and your plan</div>
        </div>
        {g.stickers.map((s) => {
          const done = isDone(g, s);
          const step = g.steps.find((x) => x.id === s.stepId);
          return (
            <div
              key={s.id}
              data-sticker-id={s.id}
              role="button"
              tabIndex={0}
              aria-label={`${s.label}${s.kind === 'milestone' ? (done ? ', milestone done' : ', milestone not done yet') : ''}`}
              onPointerDown={(e) => onDown(e, s)}
              onPointerUp={() => onUp(s)}
              onKeyDown={(e) => {
                const k: Record<string, [number, number]> = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] };
                if (k[e.key]) { e.preventDefault(); nudge(s.id, ...k[e.key]); }
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(s.id); setFlipped((f) => (f === s.id ? null : s.id)); }
              }}
              className={cx('absolute cursor-grab rounded-full outline-none focus-visible:ring-2 focus-visible:ring-plum active:cursor-grabbing', sel === s.id && 'drop-shadow-[0_0_14px_rgba(255,146,15,.8)]')}
              style={{ left: `${s.x}%`, top: `${s.y}%`, transform: `translate(-50%,-50%) rotate(${s.rot}deg) scale(${s.scale})`, zIndex: sel === s.id ? 10 : 1 }}
            >
              {flipped === s.id ? (
                <div className="w-[150px] rounded-2xl border-2 border-cta bg-ivory-50 p-3 text-left text-[12px] leading-snug text-ink shadow-lift">
                  {s.kind === 'milestone' && step ? (
                    <><div className="font-semibold">{step.title}</div><div className="mt-1 text-ink-mute">{done ? 'Done for real.' : step.objective}</div></>
                  ) : (
                    <><div className="font-semibold text-plum">Obstacle</div><div>{g.woop.obstacle || 'Not set yet'}</div><div className="mt-1.5 font-semibold text-plum">Plan</div><div>{g.woop.plan || 'Not set yet'}</div></>
                  )}
                </div>
              ) : (
                <StickerFace art={s.art} label={s.label} palette={s.palette} size={104} muted={s.kind === 'milestone' && !done} done={done} />
              )}
            </div>
          );
        })}
      </div>

      <div className="px-4 pb-6 pt-3">
        {selected ? (
          <div className="glass flex items-center justify-between rounded-full border border-white/10 px-2 py-1">
            <IconButton label="Rotate left" onClick={() => upd(selected.id, { rot: selected.rot - 8 })}><RotateCcw size={18} /></IconButton>
            <IconButton label="Rotate right" onClick={() => upd(selected.id, { rot: selected.rot + 8 })}><RotateCw size={18} /></IconButton>
            <IconButton label="Smaller" onClick={() => upd(selected.id, { scale: Math.max(0.6, +(selected.scale - 0.15).toFixed(2)) })}><ZoomOut size={18} /></IconButton>
            <IconButton label="Bigger" onClick={() => upd(selected.id, { scale: Math.min(1.8, +(selected.scale + 0.15).toFixed(2)) })}><ZoomIn size={18} /></IconButton>
            {selected.kind !== 'milestone'
              ? <IconButton label="Remove sticker" onClick={() => { dispatch({ type: 'removeSticker', goalId: g.id, id: selected.id }); setSel(null); }}><Trash2 size={18} /></IconButton>
              : <span className="w-11" />}
            <button className="px-3 text-[14px] font-medium text-plum" onClick={() => setSel(null)}>Done</button>
          </div>
        ) : (
          <Button size="lg" className="w-full" onClick={() => setAdding(true)}><Plus size={18} /> Add a sticker</Button>
        )}
      </div>

      <Sheet open={adding} onClose={() => { setAdding(false); setOpts(null); setErr(''); }} title="Make a sticker">
        <div className="flex items-center justify-between"><SimBadge>Simulated image generation</SimBadge><span className="text-[13px] text-ink-mute tnum">{left} left this month</span></div>
        <p className="mt-3 text-[14px] text-ink-mute">Describe a moment you’re working toward. Stickers can’t show real people.</p>
        <div className="mt-3 flex gap-2">
          <label htmlFor="sticker-prompt" className="sr-only">Sticker description</label>
          <input id="sticker-prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && generate()} placeholder="e.g. me on stage, confident" maxLength={60} className="min-w-0 flex-1 rounded-full border border-line bg-ivory-200 px-4 py-3 text-[16px] text-ink outline-none focus:border-plum" />
          <Button disabled={!prompt.trim() || busy || left === 0} onClick={generate} aria-label="Generate sticker">{busy ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}</Button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">{IDEAS.map((i) => <button key={i} onClick={() => setPrompt(i)} className="rounded-full bg-white/5 px-3 py-1.5 text-[13px] text-ink-soft ring-1 ring-white/10">{i}</button>)}</div>
        {left === 0 && <p className="mt-4 text-[14px] text-ink-soft">You’ve used this month’s stickers. <button className="text-plum underline" onClick={() => { setAdding(false); open({ kind: 'paywall', reason: 'Premium includes 30 generated stickers a month; Elite includes 100.' }); }}>See plans</button></p>}
        {err && <p role="alert" className="mt-4 rounded-2xl bg-clay-100 p-3 text-[14px] text-clay-500">{err}</p>}
        {opts && (
          <div className="mt-5">
            <div className="text-[13px] font-medium text-ink-mute">Pick one to place on your board</div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {opts.map((o, i) => (
                <button key={i} onClick={() => place(o)} aria-label={`Place sticker option ${i + 1}: ${artByKey(o.art).key}`} className="grid place-items-center rounded-2xl bg-white/5 py-3 ring-1 ring-white/10 hover:ring-plum">
                  <StickerFace art={o.art} label={o.label} palette={o.palette} size={88} />
                </button>
              ))}
            </div>
          </div>
        )}
      </Sheet>
      <Sheet open={!!exportUrl} onClose={() => setExportUrl(null)} title="Your board">
        {exportUrl && <img src={exportUrl} alt={`Goal board for ${g.title}`} className="w-full rounded-2xl" />}
        <p className="mt-3 text-[13px] text-ink-mute">Press and hold the image (or right-click) to save it.</p>
      </Sheet>
    </div>
  );
}
