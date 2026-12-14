import { useId } from 'react';
import type { AvatarSpec } from '../types';

/**
 * Studio-lit portrait: warm backdrop, shaded face with features, hair with a
 * highlight and an orange rim light. If `spec.photo` is set, a real headshot is
 * shown instead, so licensed photography can replace the illustrations later.
 */
export function Avatar({ spec, size = 48, ring = false, label }: { spec: AvatarSpec; size?: number; ring?: boolean; label?: string }) {
  const id = useId().replace(/:/g, '');
  const cls = ring ? 'rounded-full ring-2 ring-plum shadow-lift' : 'rounded-full';
  if (spec.photo) return <img src={spec.photo} width={size} height={size} alt={label ?? ''} className={`${cls} object-cover`} style={{ flex: 'none', width: size, height: size }} />;
  const { skin, hair, style, top, glasses } = spec;
  const lip = shade(skin, -0.28);
  const dark = shade(skin, -0.22);
  const brow = shade(hair, -0.1);
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cls} style={{ flex: 'none' }}>
      <defs>
        <clipPath id={`c${id}`}><circle cx="32" cy="32" r="32" /></clipPath>
        <radialGradient id={`b${id}`} cx="35%" cy="25%" r="85%"><stop offset="0" stopColor="#FFB547" /><stop offset=".55" stopColor="#E06A0E" /><stop offset="1" stopColor="#5A2006" /></radialGradient>
        <radialGradient id={`f${id}`} cx="40%" cy="35%" r="70%"><stop offset="0" stopColor={shade(skin, 0.12)} /><stop offset=".7" stopColor={skin} /><stop offset="1" stopColor={dark} /></radialGradient>
        <linearGradient id={`r${id}`} x1="0" x2="1"><stop offset="0" stopColor="#FFB13B" stopOpacity=".55" /><stop offset=".35" stopColor="#FFB13B" stopOpacity="0" /></linearGradient>
        <linearGradient id={`t${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={shade(top, 0.1)} /><stop offset="1" stopColor={shade(top, -0.35)} /></linearGradient>
      </defs>
      <g clipPath={`url(#c${id})`}>
        <rect width="64" height="64" fill={`url(#b${id})`} />
        {(style === 'long' || style === 'wave') && <path d={style === 'long' ? 'M19 26c0-10 6-16 13-16s13 6 13 16v22H19z' : 'M17.5 27c0-10 7-16 14.5-16s14.5 6 14.5 16c0 6 2 9 3 14h-35c1-5 3-8 3-14z'} fill={shade(hair, -0.12)} />}
        <path d="M9 64c1-11 9.5-17 23-17s22 6 23 17z" fill={`url(#t${id})`} />
        <path d="M26.5 47.5c1.6 2.6 3.4 3.6 5.5 3.6s3.9-1 5.5-3.6" fill="none" stroke={shade(top, -0.45)} strokeWidth="1" opacity=".6" />
        <path d="M27 37h10v11c-2.5 2-7.5 2-10 0z" fill={skin} />
        <path d="M27 40.5c3 2.2 7 2.2 10 0v3.2c-3 2-7 2-10 0z" fill="#000" opacity=".16" />
        {/* ears */}
        <ellipse cx="21.6" cy="30.5" rx="1.7" ry="2.8" fill={dark} />
        <ellipse cx="42.4" cy="30.5" rx="1.7" ry="2.8" fill={dark} />
        <ellipse cx="32" cy="29" rx="10.3" ry="12" fill={`url(#f${id})`} />
        {/* features */}
        <path d={`M26 25.4q2-1.3 4 -.2`} stroke={brow} strokeWidth="1.1" fill="none" strokeLinecap="round" />
        <path d={`M34 25.2q2-1.1 4 .2`} stroke={brow} strokeWidth="1.1" fill="none" strokeLinecap="round" />
        <ellipse cx="28.2" cy="28.6" rx="1.35" ry=".95" fill="#fff" opacity=".85" />
        <ellipse cx="35.8" cy="28.6" rx="1.35" ry=".95" fill="#fff" opacity=".85" />
        <circle cx="28.4" cy="28.7" r=".8" fill="#2A170E" />
        <circle cx="36" cy="28.7" r=".8" fill="#2A170E" />
        <path d="M32.3 29.5c.3 1.8.9 3.3 1.1 4.4-.6.5-1.7.6-2.6.2" fill="none" stroke={dark} strokeWidth=".8" strokeLinecap="round" />
        <path d="M29.4 36.4q2.6 1.4 5.2 0" stroke={lip} strokeWidth="1.25" fill="none" strokeLinecap="round" />
        <ellipse cx="26.6" cy="33" rx="2" ry="1.2" fill="#FF7A59" opacity=".14" />
        <ellipse cx="37.4" cy="33" rx="2" ry="1.2" fill="#FF7A59" opacity=".14" />
        {/* hair */}
        {style === 'short' && <path d="M21 28c-1.2-9.5 5-14.5 11-14.5 7 0 12.5 4.5 11 13.5-1.5-5-5.5-7.5-11-7.5-4.5 0-9 2.5-11 8.5z" fill={hair} />}
        {style === 'crop' && <path d="M21.6 25.5c0-7.5 5-11.5 10.4-11.5s10.4 4 10.4 11.5c-2.8-4-7-5.2-10.4-5.2s-7.6 1.2-10.4 5.2z" fill={hair} />}
        {style === 'curly' && <g fill={hair}>{[[23, 19, 5], [29, 15, 5.5], [36, 15, 5.5], [42, 20, 5], [21.5, 25, 3.8], [42.5, 26, 3.8], [32, 17, 4]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>}
        {style === 'bun' && <g fill={hair}><circle cx="32" cy="12" r="6" /><path d="M21 28c-1-9 5-14 11-14s12 5 11 14c-2-6-6-8.5-11-8.5s-9 2.5-11 8.5z" /></g>}
        {style === 'long' && <path d="M21 28.5c-1-9.5 5-14.5 11-14.5s12 5 11 14.5c-3-5.5-7-8.5-11-8.5s-8 3-11 8.5z" fill={hair} />}
        {style === 'wave' && <path d="M20.5 31c-1-10.5 5-17 11.5-17s13 6.5 11.5 17c-2-7.5-5-10.5-11.5-10.5s-9.5 3-11.5 10.5z" fill={hair} />}
        {style !== 'bald' && <path d="M26 17.5c3-1.6 7.5-1.8 10.5-.2" stroke="#fff" strokeOpacity=".22" strokeWidth="1.4" fill="none" strokeLinecap="round" />}
        {glasses && <g fill="none" stroke="#1A0E08" strokeWidth="1.2" opacity=".85"><rect x="24.6" y="26.4" width="7" height="5" rx="2.2" /><rect x="32.4" y="26.4" width="7" height="5" rx="2.2" /><path d="M31.6 28.6h.8" /></g>}
        {/* warm rim light */}
        <rect width="64" height="64" fill={`url(#r${id})`} />
      </g>
    </svg>
  );
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}
