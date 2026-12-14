import { COACH } from '../data/characters';
import { Portrait } from './Portrait';

/** Welcome hero: the coach portrait with a glowing halo and a sample exchange. */
export function HeroArt({ className = '' }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden ${className}`} aria-hidden>
      <Portrait ch={COACH} className="absolute inset-y-0 right-0 w-[88%]" />
      <div className="glass absolute left-[5%] top-[16%] max-w-[54%] rounded-[22px] rounded-bl-md border border-white/10 px-3.5 py-2.5 text-[13px] leading-snug text-ink">I can’t do Saturday, but I’d love to help you celebrate.</div>
      <div className="amber-card absolute bottom-[14%] left-[8%] max-w-[50%] rounded-[22px] rounded-br-md px-3.5 py-2.5 text-[13px] font-medium leading-snug text-ivory shadow-lift">Fair enough. Thanks for being straight with me.</div>
    </div>
  );
}
