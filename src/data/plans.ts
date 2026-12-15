import type { Tier } from '../types';

export const TIER_RANK: Record<Tier, number> = { free: 0, premium: 1, elite: 2 };
export const FREE_DAILY_SESSIONS = 3;
export const GOAL_LIMIT: Record<Tier, number> = { free: 1, premium: 3, elite: Infinity };
export const STEP_LIMIT: Record<Tier, number> = { free: 3, premium: Infinity, elite: Infinity };
export const STICKER_LIMIT: Record<Tier, number> = { free: 3, premium: 30, elite: 100 };

export const PLANS: { id: Tier; name: string; price: string; per: string; note: string; features: string[] }[] = [
  { id: 'free', name: 'Free', price: '$0', per: '', note: 'Start building the habit', features: ['One active goal with up to 3 mapped conversations', 'One daily five-minute challenge', 'Up to 3 text simulations a day', '3 generated stickers a month', 'The Coach mentor and basic feedback'] },
  { id: 'premium', name: 'Premium', price: '$24.99', per: '/month', note: 'For steady, structured progress', features: ['Three active goals with full conversation maps', 'The full scenario library and voice practice (60 voice minutes a month)', '30 generated stickers a month', 'All mentors, including historical voices', 'Detailed feedback with rewrites and progress insights'] },
  { id: 'elite', name: 'Elite', price: '$49.99', per: '/month', note: 'For high-stakes conversations', features: ['Everything in Premium, with unlimited goals', 'Expert simulations with tougher characters', 'Up to 200 voice minutes and 100 stickers a month', 'Custom scenarios from your real situations', 'A personalised coaching plan, reviewed each week'] },
];
