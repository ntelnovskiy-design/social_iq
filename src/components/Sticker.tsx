import { Check } from 'lucide-react';
import { artByKey, STICKER_PALETTES } from '../data/stickers';
import { cx } from '../lib/util';

/** Die-cut sticker: white border, warm gradient, icon art and a handwritten-style label. */
export function StickerFace({ art, label, palette = 0, size = 96, muted, done }: { art?: string; label: string; palette?: number; size?: number; muted?: boolean; done?: boolean }) {
  const A = artByKey(art);
  const [a, b] = STICKER_PALETTES[palette % STICKER_PALETTES.length];
  return (
    <div className={cx('relative flex flex-col items-center', muted && 'opacity-45 grayscale')} style={{ width: size }}>
      <div className="grid place-items-center rounded-full border-[3px] border-cta shadow-[0_6px_16px_rgba(0,0,0,.45)]" style={{ width: size * 0.78, height: size * 0.78, background: `radial-gradient(circle at 35% 30%, ${a}, ${b})` }}>
        <A.icon size={size * 0.36} className="text-cta" strokeWidth={1.8} aria-hidden />
      </div>
      <div className="-mt-2 max-w-full rounded-full border-2 border-cta bg-ivory-50 px-2 py-0.5 text-center text-[11px] font-semibold leading-tight text-ink shadow-[0_4px_10px_rgba(0,0,0,.35)]" style={{ fontSize: Math.max(10, size * 0.115) }}>
        <span className="line-clamp-2">{label}</span>
      </div>
      {done && <span className="absolute right-1 top-0 grid h-6 w-6 place-items-center rounded-full border-2 border-cta bg-sage-500 text-cta" aria-label="Done"><Check size={13} strokeWidth={3} /></span>}
    </div>
  );
}
