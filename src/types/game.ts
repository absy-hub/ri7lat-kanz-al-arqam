/**
 * التعريفات والأنواع البرمجية للعبة "رحلة كنز الأرقام"
 */

export type ScreenMode =
  | 'START'
  | 'MAP'
  | 'ARENA'
  | 'STAGE_COMPLETE'
  | 'OUT_OF_HEARTS'
  | 'VICTORY';

export type Difficulty = 'beginner' | 'intermediate' | 'expert';

export type ChallengeFocus =
  | 'all'
  | 'addition'
  | 'subtraction'
  | 'multiplication'
  | 'division';

export type AvatarId = 'explorer' | 'robot' | 'astronaut';

export type MathSkill =
  | 'addition'
  | 'subtraction'
  | 'multiplication'
  | 'division'
  | 'fractions_patterns'
  | 'equations';

export type QuestionFormat = 'choices' | 'missing_number' | 'numeric_input';

export type StationVisualTheme =
  | 'gate'
  | 'bridge'
  | 'chests'
  | 'oasis'
  | 'summit'
  | 'vault';

export interface AvatarOption {
  id: AvatarId;
  name: string;
  role: string;
  image: string;
  accentColor: string;
}

export interface StationConfig {
  id: number;
  title: string;
  subtitle: string;
  storyBrief: string;
  defaultSkillLabel: string;
  visualTheme: StationVisualTheme;
  /** إحداثيات الموقع على خريطة الجزيرة بالنسب المئوية */
  mapX: number;
  mapY: number;
  accentHex: string;
  surfaceTint: string;
  propLabel: string;
}

export interface MathQuestion {
  id: string;
  skill: MathSkill;
  skillLabel: string;
  format: QuestionFormat;
  /** وصف قصصي قصير مرتبط بالمحطة */
  storyPrompt: string;
  /** نص السؤال أو المعادلة الرياضية */
  equationDisplay: string;
  /** هل المعادلة رقمية تُعرض من اليسار لليمين أم جملة عربية */
  isLtrEquation: boolean;
  /** الخيارات المتعددة (فارغة عند الإدخال الرقمي المباشر) */
  choices: number[];
  correctAnswer: number;
  /** رسالة تشجيع قصصية عند الإجابة الصحيحة */
  successStory: string;
  /** خطوات الشرح التعليمي المبسط عند الإجابة الخاطئة */
  explanationTitle: string;
  explanationSteps: string[];
  explanationSummary: string;
}

export interface StationProgress {
  completed: boolean;
  stars: number; // 0 إلى 3 نجوم
  bestAccuracy: number; // 0 إلى 100
  attempts: number;
}

export interface SkillPerformance {
  attempted: number;
  correct: number;
}

export interface StageOutcome {
  stationId: number;
  starsEarned: number;
  gemsEarned: number;
  correctCount: number;
  totalQuestions: number;
  accuracy: number;
  unlockedNextStation: boolean;
  isFinalStation: boolean;
}

export interface AdventureSaveState {
  version: number;
  playerName: string;
  avatarId: AvatarId;
  difficulty: Difficulty;
  focus: ChallengeFocus;
  timerEnabled: boolean;
  soundMuted: boolean;
  totalGems: number;
  /** رقم أعلى محطة مفتوحة (1 إلى 6) */
  unlockedStationId: number;
  /** المحطة التي يقف عليها المغامر حالياً على الخريطة */
  currentStationId: number;
  stationProgress: Record<number, StationProgress>;
  skillStats: Record<MathSkill, SkillPerformance>;
  totalAnswered: number;
  totalCorrect: number;
  hasStarted: boolean;
}
