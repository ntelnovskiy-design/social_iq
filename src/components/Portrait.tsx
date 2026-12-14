import { useId } from 'react';
import type { Character } from '../types';

/**
 * Cinematic hero portrait. Uses the character's photo when one is supplied
 * (`avatar.photo`); otherwise draws a backlit profile silhouette with a warm
 * rim light and a glowing halo, so screens keep a photographic mood without
 * stock imagery.
 */
export function Portrait({ ch, className = '', halo = true, flip = false }: { ch: Character; className?: string; halo?: boolean; flip?: boolean }) {
  const id = useId().replace(/:/g, '');
  const long = ch.avatar.style === 'long' || ch.avatar.style === 'wave';
  const bun = ch.avatar.style === 'bun';
  const head = 'M160 48C205 50 232 85 228 130C226 158 214 176 205 190C200 215 205 240 222 258C262 276 300 292 312 372L-12 372C10 310 62 278 110 262C124 252 128 236 126 222C118 220 110 216 108 206C104 200 106 196 103 192C99 188 102 184 100 180C96 172 88 166 90 160C92 154 100 150 101 142C102 120 100 100 108 84C118 62 136 48 160 48Z';
  const hair = long
    ? 'M102 98C96 58 130 28 170 30C220 33 246 74 240 124C236 170 246 220 262 262C236 262 214 246 206 214C202 190 212 170 214 150C214 124 204 108 186 100C160 88 128 92 102 98Z'
    : bun
      ? 'M104 96C100 62 130 36 168 36C212 38 238 72 234 116C232 146 222 166 210 182C214 150 206 122 186 106C160 88 128 90 104 96ZM196 40a26 26 0 1 0 1 0Z'
      : ch.avatar.style === 'curly'
        ? 'M98 100C86 60 120 24 166 26C216 28 248 66 240 118C236 148 224 170 210 184C214 152 206 124 186 106C160 88 124 94 98 100Z'
        : 'M106 92C104 60 132 38 168 38C210 40 234 72 230 114C228 142 220 160 210 176C212 146 204 120 184 104C160 86 130 88 106 92Z';
  return (
    <div className={`overflow-hidden ${className}`} aria-hidden>
      {ch.avatar.photo ? (
        <>
          <img src={ch.avatar.photo} alt="" className="absolute inset-0 h-full w-full object-cover object-top" style={{ maskImage: 'linear-gradient(90deg, transparent 0%, #000 28%)', WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 28%)' }} />
          {halo && <div className="absolute left-[-30%] top-[14%] h-[95%] w-[150%] rounded-[50%] border-t-2 border-[#FFC04A]/80" style={{ filter: 'drop-shadow(0 0 10px rgba(255,146,15,.8))' }} />}
        </>
      ) : (
        <svg viewBox="0 0 300 360" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
          <defs>
            <radialGradient id={`g${id}`} cx="38%" cy="34%" r="70%"><stop offset="0" stopColor="#FF9A2E" stopOpacity=".95" /><stop offset=".35" stopColor="#B8470A" stopOpacity=".7" /><stop offset="1" stopColor="#160A05" stopOpacity="0" /></radialGradient>
            <linearGradient id={`s${id}`} x1="0" x2="1"><stop offset="0" stopColor="#2A140A" /><stop offset=".55" stopColor="#120805" /><stop offset="1" stopColor="#0B0503" /></linearGradient>
            <linearGradient id={`r${id}`} x1="0" x2="1"><stop offset="0" stopColor="#FFC56B" /><stop offset=".3" stopColor="#FF8A1F" stopOpacity=".7" /><stop offset=".55" stopColor="#FF8A1F" stopOpacity="0" /></linearGradient>
            <filter id={`b${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" /></filter>
          </defs>
          <circle cx="118" cy="130" r="150" fill={`url(#g${id})`} />
          {halo && <circle cx="150" cy="140" r="118" fill="none" stroke="#FFB347" strokeWidth="2.5" strokeDasharray="420 400" strokeDashoffset="-180" opacity=".9" filter={`url(#b${id})`} />}
          {halo && <circle cx="150" cy="140" r="118" fill="none" stroke="#FFD08A" strokeWidth="1.2" strokeDasharray="420 400" strokeDashoffset="-180" />}
          <path d={head} fill={`url(#s${id})`} />
          <path d={hair} fill="#0B0503" />
          <path d={head} fill="none" stroke={`url(#r${id})`} strokeWidth="6" filter={`url(#b${id})`} opacity=".9" />
          <path d={head} fill="none" stroke={`url(#r${id})`} strokeWidth="1.6" />
          <path d={hair} fill="none" stroke={`url(#r${id})`} strokeWidth="1.4" opacity=".8" />
          {ch.avatar.glasses && <path d="M98 150h26" stroke="#FFB347" strokeWidth="2" strokeLinecap="round" opacity=".7" />}
        </svg>
      )}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(33,12,6,0) 40%, rgba(33,12,6,.8) 82%, #210C06 100%)' }} />
    </div>
  );
}

export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path d="M16 3a13 13 0 0 0-11.3 19.4L3 29l6.8-1.7A13 13 0 1 0 16 3z" fill="#FF9A1A" />
      <path d="M12 11.5a6 6 0 0 1 0 9M16 9a9.5 9.5 0 0 1 0 14M20 7a13 13 0 0 1 0 18" fill="none" stroke="#160A05" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
