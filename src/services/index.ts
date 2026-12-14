/**
 * Service registry. Every external capability goes through one of these seams,
 * so the prototype's mocks can be swapped for production implementations:
 *
 *  - ai.engine  → LLM role-play via your backend (streaming responses)
 *  - ai.coach   → LLM analysis of pasted conversations
 *  - voice      → speech-to-text and neural text-to-speech
 *  - billing    → App Store / Play / Stripe subscriptions
 *  - auth       → account sign-in and cloud sync
 */
import { mockEngine } from './ai/mockEngine';
import { mockCoach } from './ai/mockCoach';
import type { Tier } from '../types';

export const ai = { engine: mockEngine, coach: mockCoach };

export const voice = {
  simulated: true,
  /** Text-to-speech using the browser's built-in voices where the host allows it. */
  speak(text: string, opts: { pitch?: number; rate?: number } = {}) {
    try {
      const synth = window.speechSynthesis;
      if (!synth) return false;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/\([^)]*\)/g, ''));
      u.pitch = opts.pitch ?? 1;
      u.rate = opts.rate ?? 1;
      u.lang = 'en-GB';
      synth.speak(u);
      return true;
    } catch {
      return false;
    }
  },
  stop() {
    try { window.speechSynthesis?.cancel(); } catch { /* not available */ }
  },
};

export const billing = {
  simulated: true,
  async checkout(tier: Tier): Promise<{ ok: true; tier: Tier; renewsOn: string }> {
    await new Promise((r) => setTimeout(r, 1200));
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return { ok: true, tier, renewsOn: d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) };
  },
};

export const auth = { simulated: true, user: null as null | { id: string; email: string } };
