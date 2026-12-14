import { STICKER_ART, STICKER_PALETTES } from '../../data/stickers';

/**
 * Simulated sticker generation. Production: an image model behind our backend
 * (style-locked prompt, safety filter, background removal). Here we pick art from
 * a curated set by keyword so the flow works offline.
 */
export interface StickerOption { art: string; palette: number; label: string }

const REAL_PERSON = /\b(elon|musk|taylor swift|obama|trump|beyonc|oprah|celebrity|famous person|real person)\b/i;

export const stickerGen = {
  simulated: true,
  async generate(prompt: string): Promise<{ ok: true; options: StickerOption[] } | { ok: false; reason: string }> {
    await new Promise((r) => setTimeout(r, 1300));
    if (REAL_PERSON.test(prompt)) return { ok: false, reason: 'Stickers can’t depict real people. Try describing the moment instead, such as “me on stage, confident”.' };
    const hits = STICKER_ART.filter((a) => a.words.test(prompt));
    const pool = hits.length ? hits : STICKER_ART;
    const seed = [...prompt].reduce((a, c) => a + c.charCodeAt(0), 0);
    const pick = (i: number) => pool[(seed + i * 7) % pool.length];
    const label = prompt.trim().replace(/^(me |i am |i'm )/i, '').slice(0, 28);
    return { ok: true, options: [0, 1, 2].map((i) => ({ art: pick(i).key, palette: (seed + i) % STICKER_PALETTES.length, label })) };
  },
};
