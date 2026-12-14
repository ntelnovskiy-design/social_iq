import type { Tier } from '../types';

export const TIER_RANK: Record<Tier, number> = { free: 0, premium: 1, elite: 2 };
export const FREE_DAILY_SESSIONS = 3;

export const PLANS: { id: Tier; name: string; price: string; per: string; note: string; features: string[] }[] = [
  { id: 'free', name: 'Free', price: '$0', per: '', note: 'Start building the habit', features: ['One daily five-minute challenge', 'Up to 3 text simulations a day from the starter library', 'Basic feedback on each session'] },
  { id: 'premium', name: 'Premium', price: '$24.99', per: '/month', note: 'For steady, structured progress', features: ['The full scenario library across all six paths', 'Voice simulations (up to 60 voice minutes a month)', 'Detailed feedback with suggested rewrites', 'Personalised weekly learning plan', 'Advanced progress tracking and insights'] },
  { id: 'elite', name: 'Elite', price: '$49.99', per: '/month', note: 'For high-stakes conversations', features: ['Everything in Premium', 'Expert simulations with tougher characters', 'Up to 200 voice minutes a month', 'Custom scenarios from your real situations', 'A personalised coaching plan, reviewed each week'] },
];
