export const uid = () => Math.random().toString(36).slice(2, 10);
export const clamp = (n: number, a = 0, b = 100) => Math.max(a, Math.min(b, n));
export const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** Local calendar date as YYYY-MM-DD (never UTC). */
export const localDate = (d = new Date()) => {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
export const parseLocal = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export const dayOfYear = (d = new Date()) => Math.floor((+d - +new Date(d.getFullYear(), 0, 0)) / 864e5);
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
