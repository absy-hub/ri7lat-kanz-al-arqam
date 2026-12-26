import type { AdventureSaveState, MathSkill } from '../types/game';

const STORAGE_KEY = 'mathquest_treasure_adventure_v1';

const EMPTY_SKILL_STATS: Record<MathSkill, { attempted: number; correct: number }> = {
  addition: { attempted: 0, correct: 0 },
  subtraction: { attempted: 0, correct: 0 },
  multiplication: { attempted: 0, correct: 0 },
  division: { attempted: 0, correct: 0 },
  fractions_patterns: { attempted: 0, correct: 0 },
  equations: { attempted: 0, correct: 0 },
};

/** إنشاء حالة افتراضية نظيفة لمغامرة جديدة */
export function createInitialAdventureState(
  overrides?: Partial<AdventureSaveState>
): AdventureSaveState {
  const initialProgress: AdventureSaveState['stationProgress'] = {};
  for (let i = 1; i <= 6; i++) {
    initialProgress[i] = {
      completed: false,
      stars: 0,
      bestAccuracy: 0,
      attempts: 0,
    };
  }

  return {
    version: 1,
    playerName: 'المغامر الشجاع',
    avatarId: 'explorer',
    difficulty: 'intermediate',
    focus: 'all',
    timerEnabled: true,
    soundMuted: false,
    totalGems: 0,
    unlockedStationId: 1,
    currentStationId: 1,
    stationProgress: initialProgress,
    skillStats: {
      addition: { ...EMPTY_SKILL_STATS.addition },
      subtraction: { ...EMPTY_SKILL_STATS.subtraction },
      multiplication: { ...EMPTY_SKILL_STATS.multiplication },
      division: { ...EMPTY_SKILL_STATS.division },
      fractions_patterns: { ...EMPTY_SKILL_STATS.fractions_patterns },
      equations: { ...EMPTY_SKILL_STATS.equations },
    },
    totalAnswered: 0,
    totalCorrect: 0,
    hasStarted: false,
    ...overrides,
  };
}

/** حفظ التقدم تلقائياً في localStorage بأمان */
export function saveAdventureState(state: AdventureSaveState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // تجاهل أخطاء التخزين في أوضاع التصفح المقيدة
  }
}

/** استرجاع التقدم المحفوظ والتحقق من سلامة بنيته */
export function loadAdventureState(): AdventureSaveState | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AdventureSaveState>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return null;
    }

    const base = createInitialAdventureState();
    return {
      ...base,
      ...parsed,
      stationProgress: {
        ...base.stationProgress,
        ...(parsed.stationProgress || {}),
      },
      skillStats: {
        ...base.skillStats,
        ...(parsed.skillStats || {}),
      },
      unlockedStationId: Math.min(6, Math.max(1, Number(parsed.unlockedStationId) || 1)),
      currentStationId: Math.min(6, Math.max(1, Number(parsed.currentStationId) || 1)),
    };
  } catch {
    return null;
  }
}

/** مسح التقدم المحفوظ عند إعادة الضبط */
export function clearAdventureState(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // تجاهل الخطأ
  }
}
