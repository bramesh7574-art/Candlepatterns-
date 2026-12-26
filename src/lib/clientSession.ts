export const HANDLE_REGEX = /^[a-zA-Z0-9._-]+$/;
export const MAX_HANDLE_LEN = 32;
export const MAX_NOTES_LEN = 4000;
export const MAX_MESSAGE_LEN = 2000;
export const MAX_SYMBOL_LEN = 40;
export const MAX_COMPLETED_STEPS = 120;
export const MAX_SAVED_TOOLS = 25;
export const MAX_STRATEGY_ENTRIES = 50;

export type ExperienceMode = 'beginner' | 'pro';
export type StrategyOutcome =
  | 'Pending'
  | 'Followed Rules (Win)'
  | 'Followed Rules (Loss)'
  | 'Broke Rules'
  | 'Skipped Correctly';
export type StrategyEmotion = 'Calm' | 'Patient' | 'Hesitant' | 'FOMO' | 'Revenge';

export interface StrategyEntry {
  id: string;
  createdAt: string;
  symbol: string;
  htf: string;
  ltf: string;
  regime: 'Uptrend' | 'Downtrend' | 'Range / Chop' | 'Breakout Expansion';
  zone: 'At Support' | 'At Resistance' | 'Mid-Range (Wait)' | 'Fresh High / Low';
  newsClear: boolean;
  confluences: string[];
  patternId: string;
  direction: 'Long' | 'Short';
  entry: number;
  stop: number;
  target: number;
  invalidation: string;
  outcome: StrategyOutcome;
  adherence: number;
  emotion: StrategyEmotion;
  reflection: string;
  lesson: string;
}

export const AVATAR_PALETTE = [
  '#0F766E',
  '#1D4ED8',
  '#4338CA',
  '#047857',
  '#B45309',
  '#9A3412',
  '#334155',
];

const SESSION_KEY = 'candlepath_device_session_v1';
const STATE_KEY = 'candlepath_study_state_v1';

export interface LocalStudyState {
  handle: string;
  avatarColor: string;
  ephemeralMediaHours: number;
  completedSteps: string[];
  savedToolIds: string[];
  notes: string;
  experienceMode: ExperienceMode;
  strategyJournal: StrategyEntry[];
}

export function sanitizeHandle(raw: string): string {
  return raw.trim().replace(/[^a-zA-Z0-9._-]/g, '').slice(0, MAX_HANDLE_LEN);
}

export function pickAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export function getOrCreateClientToken(): string {
  try {
    const existing = window.localStorage.getItem(SESSION_KEY);
    if (existing && existing.length >= 16) return existing;
    const token = `${generateId()}-${generateId()}`;
    window.localStorage.setItem(SESSION_KEY, token);
    return token;
  } catch {
    return `${generateId()}-${generateId()}`;
  }
}

export function loadLocalStudyState(): LocalStudyState {
  const fallbackHandle = `trader_${Math.floor(1000 + Math.random() * 9000)}`;
  const fallback: LocalStudyState = {
    handle: fallbackHandle,
    avatarColor: pickAvatarColor(fallbackHandle),
    ephemeralMediaHours: 24,
    completedSteps: [],
    savedToolIds: ['tv-supercharts', 'tv-paper'],
    notes: '',
    experienceMode: 'beginner',
    strategyJournal: [],
  };

  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (!raw) {
      window.localStorage.setItem(STATE_KEY, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<LocalStudyState>;
    const handle =
      typeof parsed.handle === 'string' && sanitizeHandle(parsed.handle).length >= 2
        ? sanitizeHandle(parsed.handle)
        : fallbackHandle;
    const experienceMode: ExperienceMode =
      parsed.experienceMode === 'pro' ? 'pro' : 'beginner';
    const strategyJournal = Array.isArray(parsed.strategyJournal)
      ? parsed.strategyJournal
          .filter((item): item is StrategyEntry => Boolean(item && typeof item.id === 'string' && typeof item.symbol === 'string'))
          .slice(0, MAX_STRATEGY_ENTRIES)
      : [];
    return {
      handle,
      avatarColor:
        typeof parsed.avatarColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.avatarColor)
          ? parsed.avatarColor
          : pickAvatarColor(handle),
      ephemeralMediaHours:
        typeof parsed.ephemeralMediaHours === 'number'
          ? Math.min(Math.max(Math.round(parsed.ephemeralMediaHours), 0), 168)
          : 24,
      completedSteps: Array.isArray(parsed.completedSteps)
        ? parsed.completedSteps.filter((x): x is string => typeof x === 'string').slice(0, MAX_COMPLETED_STEPS)
        : [],
      savedToolIds: Array.isArray(parsed.savedToolIds)
        ? parsed.savedToolIds.filter((x): x is string => typeof x === 'string').slice(0, MAX_SAVED_TOOLS)
        : ['tv-supercharts', 'tv-paper'],
      notes: typeof parsed.notes === 'string' ? parsed.notes.slice(0, MAX_NOTES_LEN) : '',
      experienceMode,
      strategyJournal,
    };
  } catch {
    return fallback;
  }
}

export function saveLocalStudyState(state: LocalStudyState): void {
  try {
    window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota failures
  }
}
