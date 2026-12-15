import { Banknote, BookOpen, Briefcase, Coffee, Crown, Dumbbell, Flag, Handshake, Heart, Home, KeyRound, Medal, MessageCircle, Mic, Mountain, Plane, Rocket, Shield, Sparkles, Star, Sun, Target, Trophy, Users, type LucideIcon } from 'lucide-react';

export interface StickerArt { key: string; icon: LucideIcon; words: RegExp }

/** Curated art set used by the simulated sticker generator. */
export const STICKER_ART: StickerArt[] = [
  { key: 'trophy', icon: Trophy, words: /win|trophy|champion|award|best|promot/i },
  { key: 'mic', icon: Mic, words: /speak|talk|present|pitch|stage|voice|podcast/i },
  { key: 'handshake', icon: Handshake, words: /deal|agree|negotiat|client|partner|contract|hire/i },
  { key: 'briefcase', icon: Briefcase, words: /job|work|career|office|role|business/i },
  { key: 'heart', icon: Heart, words: /love|relationship|partner|family|close|care|kind/i },
  { key: 'mountain', icon: Mountain, words: /climb|summit|hard|challenge|peak|grow/i },
  { key: 'plane', icon: Plane, words: /travel|trip|move|abroad|fly|holiday/i },
  { key: 'home', icon: Home, words: /home|house|flat|apartment|family/i },
  { key: 'rocket', icon: Rocket, words: /launch|startup|start|fast|scale|build/i },
  { key: 'star', icon: Star, words: /star|shine|confiden|proud|bright/i },
  { key: 'coffee', icon: Coffee, words: /coffee|friend|meet|chat|catch up|cafe/i },
  { key: 'book', icon: BookOpen, words: /learn|read|study|course|book|skill/i },
  { key: 'medal', icon: Medal, words: /medal|finish|complete|achiev|goal/i },
  { key: 'sun', icon: Sun, words: /calm|weekend|rest|balance|morning|happy|peace/i },
  { key: 'key', icon: KeyRound, words: /unlock|access|key|open door|opportunit/i },
  { key: 'users', icon: Users, words: /team|lead|manage|network|people|community/i },
  { key: 'crown', icon: Crown, words: /lead|senior|director|boss|confident|own/i },
  { key: 'flag', icon: Flag, words: /milestone|first|begin|mark|deadline/i },
  { key: 'dumbbell', icon: Dumbbell, words: /strong|fit|gym|health|energy/i },
  { key: 'money', icon: Banknote, words: /money|salary|raise|pay|income|earn|\$/i },
  { key: 'message', icon: MessageCircle, words: /conversation|message|ask|say|tell/i },
  { key: 'shield', icon: Shield, words: /boundar|protect|no\b|safe|defend/i },
  { key: 'target', icon: Target, words: /focus|aim|target|objective/i },
  { key: 'sparkles', icon: Sparkles, words: /dream|magic|inspir|vision|new/i },
];

export const STICKER_PALETTES = [
  ['#FFC04A', '#E07A00'],
  ['#FF8F7A', '#B83A12'],
  ['#FFD98A', '#C98A1A'],
  ['#8FD694', '#2E7D4F'],
  ['#7FD1C7', '#22706A'],
  ['#F5B7A8', '#9C3D54'],
];

export const artByKey = (key?: string) => STICKER_ART.find((a) => a.key === key) ?? STICKER_ART[STICKER_ART.length - 1];
