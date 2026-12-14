import { type ButtonHTMLAttributes, type ReactNode, useEffect } from 'react';
import { ChevronLeft, Lock, Sparkles, X } from 'lucide-react';
import { cx } from '../lib/util';

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'quiet';
export function Button({ variant = 'primary', size = 'md', className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: 'md' | 'lg' | 'sm' }) {
  return (
    <button
      {...rest}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-full font-medium transition active:scale-[.98] disabled:opacity-40 disabled:pointer-events-none',
        size === 'lg' && 'h-14 px-7 text-[17px]',
        size === 'md' && 'h-12 px-5 text-[15px]',
        size === 'sm' && 'h-10 px-4 text-[14px]',
        variant === 'primary' && 'bg-cta text-cta-ink font-[650] hover:bg-white shadow-[0_10px_30px_-12px_rgba(255,146,15,.6)]',
        variant === 'secondary' && 'glass text-ink border border-white/10 hover:border-plum-300',
        variant === 'ghost' && 'text-plum hover:bg-plum-50',
        variant === 'quiet' && 'bg-plum-50 text-plum hover:bg-plum-100',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function IconButton({ label, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button aria-label={label} title={label} {...rest} className={cx('grid h-11 w-11 place-items-center rounded-full text-ink transition hover:bg-ink/5 active:scale-95', className)}>
      {children}
    </button>
  );
}

export function Chip({ active, children, onClick, className }: { active?: boolean; children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className={cx('h-10 shrink-0 rounded-full border px-4 text-[14px] transition', active ? 'border-plum bg-plum text-ivory-50' : 'border-white/10 glass text-ink-soft hover:border-plum-300', className)}>
      {children}
    </button>
  );
}

export function Toggle({ checked, onChange, label, desc, id }: { checked: boolean; onChange: (v: boolean) => void; label: string; desc?: string; id: string }) {
  return (
    <label htmlFor={id} className="flex min-h-[56px] cursor-pointer items-center gap-4 py-2">
      <span className="flex-1">
        <span className="block text-[15px] text-ink">{label}</span>
        {desc && <span className="block text-[13px] text-ink-mute">{desc}</span>}
      </span>
      <span className="relative inline-flex">
        <input id={id} type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-7 w-12 rounded-full bg-ivory-300 transition peer-checked:bg-plum peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-plum-500" />
        <span className="absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-full bg-ivory-200 p-1">
      {options.map((o) => (
        <button key={o.value} role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)} className={cx('flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-[14px] transition', value === o.value ? 'bg-ink text-ivory font-medium shadow-soft' : 'text-ink-mute hover:text-ink')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Ring({ value, size = 64, stroke = 5, color = '#FFA51F', track = '#4A2E1E', children }: { value: number; size?: number; stroke?: number; color?: string; track?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFC04D" /><stop offset="1" stopColor="#F06A00" /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(100, value)) / 100)} style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.2,.7,.2,1)' }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

export function Bar({ value, color = 'linear-gradient(90deg,#F06A00,#FFB23D)', track = 'rgba(255,255,255,.08)', height = 6 }: { value: number; color?: string; track?: string; height?: number }) {
  return (
    <div className="w-full overflow-hidden rounded-full" style={{ background: track, height }}>
      <div className="h-full rounded-full" style={{ width: `${Math.max(2, Math.min(100, value))}%`, background: color, boxShadow: color.includes('gradient') ? '0 0 12px rgba(255,140,20,.45)' : undefined, transition: 'width .9s cubic-bezier(.2,.7,.2,1)' }} />
    </div>
  );
}

export function Header({ title, onBack, right, sub, clear }: { title?: string; onBack?: () => void; right?: ReactNode; sub?: string; clear?: boolean }) {
  return (
    <div className={cx('top-0 z-20 flex h-14 items-center gap-1 px-2', clear ? 'relative' : 'sticky bg-ivory-100/85 backdrop-blur')}>
      {onBack ? <IconButton label="Back" onClick={onBack}><ChevronLeft size={22} /></IconButton> : <span className="w-2" />}
      <div className="flex-1 text-center">
        {title && <div className="truncate text-[15px] font-medium text-ink">{title}</div>}
        {sub && <div className="text-[12px] text-ink-mute">{sub}</div>}
      </div>
      <div className="flex min-w-11 justify-end">{right}</div>
    </div>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-50 flex items-end" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" className="absolute inset-0 animate-fade bg-ink/40" onClick={onClose} />
      <div className="relative max-h-[88%] w-full animate-rise overflow-y-auto rounded-t-[28px] bg-ivory-50 px-5 pb-8 pt-3">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" />
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-[26px] leading-tight text-ink">{title}</h2>
          <IconButton label="Close" onClick={onClose}><X size={20} /></IconButton>
        </div>
        {children}
      </div>
    </div>
  );
}

export function SimBadge({ children = 'Simulated AI', className }: { children?: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full border border-dashed border-plum-300 bg-plum-50 px-2.5 py-0.5 text-[12px] font-medium text-plum-500', className)}>
      <Sparkles size={12} aria-hidden /> {children}
    </span>
  );
}

export function TierTag({ tier }: { tier: 'premium' | 'elite' }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-medium', tier === 'elite' ? 'bg-navy text-ivory-50' : 'bg-lavender-100 text-plum')}>
      <Lock size={11} aria-hidden /> {tier === 'elite' ? 'Elite' : 'Premium'}
    </span>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 className="font-display text-[26px] leading-none text-ink">{children}</h2>
      {action}
    </div>
  );
}

export function Card({ children, className, ...rest }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={cx('rounded-xl3 bg-ivory-50 p-5 shadow-soft ring-1 ring-white/5', className)}>{children}</div>;
}
