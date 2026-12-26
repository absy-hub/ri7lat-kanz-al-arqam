import type {
  AvatarOption,
  ChallengeFocus,
  Difficulty,
  MathSkill,
  StationConfig,
} from '../types/game';

/** مسارات الصور التوضيحية المولّدة للعبة */
export const GAME_ASSETS = {
  heroBanner: '/src/assets/images/hero_math_adventure_1798278735976.jpg',
  adventureMap: '/src/assets/images/map_adventure_atlas_1798278736556.jpg',
  treasureVictory: '/src/assets/images/treasure_vault_victory_1798278740202.jpg',
  avatars: {
    explorer: '/src/assets/images/avatar_explorer_1798278739007.jpg',
    robot: '/src/assets/images/avatar_robot_1798278738269.jpg',
    astronaut: '/src/assets/images/avatar_astronaut_1798278739200.jpg',
  },
} as const;

/** الشخصيات المتاحة لاختيار المغامر */
export const AVATAR_OPTIONS: AvatarOption[] = [
  {
    id: 'explorer',
    name: 'المستكشفة الشجاعة',
    role: 'حاملة البوصلة الذهبية',
    image: GAME_ASSETS.avatars.explorer,
    accentColor: '#0E7C66',
  },
  {
    id: 'robot',
    name: 'الروبوت الذكي',
    role: 'خبير الحسابات الدقيقة',
    image: GAME_ASSETS.avatars.robot,
    accentColor: '#0284C7',
  },
  {
    id: 'astronaut',
    name: 'رائد الفضاء',
    role: 'مكتشف النجوم والأرقام',
    image: GAME_ASSETS.avatars.astronaut,
    accentColor: '#D97706',
  },
];

/** إعدادات مستويات الصعوبة */
export const DIFFICULTY_CONFIG: Record<
  Difficulty,
  {
    label: string;
    description: string;
    secondsPerQuestion: number;
    gemsPerCorrect: number;
    questionsPerStation: number;
  }
> = {
  beginner: {
    label: 'مستكشف مبتدئ',
    description: 'أعداد صغيرة وشرح مبسط بوتيرة هادئة',
    secondsPerQuestion: 45,
    gemsPerCorrect: 15,
    questionsPerStation: 5,
  },
  intermediate: {
    label: 'مغامر متوسط',
    description: 'تحديات متوازنة تجمع بين الاختيارات والإدخال السريع',
    secondsPerQuestion: 32,
    gemsPerCorrect: 20,
    questionsPerStation: 5,
  },
  expert: {
    label: 'خبير التحدي',
    description: 'أعداد أكبر ومعادلات ناقصة تتطلب سرعة ودقة',
    secondsPerQuestion: 24,
    gemsPerCorrect: 30,
    questionsPerStation: 5,
  },
};

/** خيارات تركيز المهارات الرياضية */
export const FOCUS_OPTIONS: Array<{
  id: ChallengeFocus;
  label: string;
  shortDesc: string;
}> = [
  { id: 'all', label: 'رحلة شاملة', shortDesc: 'جميع المهارات عبر المحطات' },
  { id: 'addition', label: 'الجمع (+)', shortDesc: 'تقوية مهارة الجمع الذهني' },
  { id: 'subtraction', label: 'الطرح (−)', shortDesc: 'إتقان الطرح والفرق العددي' },
  { id: 'multiplication', label: 'الضرب (×)', shortDesc: 'جداول الضرب والأنماط' },
  { id: 'division', label: 'القسمة (÷)', shortDesc: 'التوزيع العادل بدون باقٍ' },
];

/** مسميات المهارات العربية ونصائح المراجعة لكل مهارة */
export const SKILL_META: Record<
  MathSkill,
  { label: string; studyTip: string }
> = {
  addition: {
    label: 'الجمع الذهني',
    studyTip: 'جرّب تقسيم الأعداد إلى عشرات وآحاد ثم اجمع كل خانة على حدة لتسهيل الحساب.',
  },
  subtraction: {
    label: 'الطرح والفرق',
    studyTip: 'اطرح العشرات أولاً ثم الآحاد، أو عُد تصاعدياً من العدد الأصغر حتى الأكبر.',
  },
  multiplication: {
    label: 'الضرب والجداول',
    studyTip: 'استعن بالحقائق السهلة مثل الضرب في 5 أو 10 ثم أضف أو اطرح مجموعة واحدة.',
  },
  division: {
    label: 'القسمة العادلة',
    studyTip: 'تذكّر أن القسمة عكس الضرب: اسأل نفسك ما العدد الذي إذا ضربته في المقسوم عليه أعطى المقسوم؟',
  },
  fractions_patterns: {
    label: 'الكسور والأنماط',
    studyTip: 'لإيجاد نصف العدد اقسمه على 2، وللربع اقسمه على 4، وفي الأنماط لاحظ مقدار الزيادة الثابتة.',
  },
  equations: {
    label: 'المعادلات الناقصة',
    studyTip: 'استخدم العملية العكسية لإيجاد الرقم المفقود؛ فالطرح يعكس الجمع والقسمة تعكس الضرب.',
  },
};

/**
 * المحطات الست في خريطة جزيرة كنز الأرقام
 * الإحداثيات مطابقة بدقة لمعالم صورة الخريطة المرسومة من اليمين إلى اليسار
 */
export const ADVENTURE_STATIONS: StationConfig[] = [
  {
    id: 1,
    title: 'بوابة الغابة',
    subtitle: 'مدخل جزيرة الأرقام',
    storyBrief:
      'تقف أمام البوابة الحجرية القديمة للغابة! حل ألغاز الأرقام لإضاءة النقوش الخمسة وفتح الطريق إلى الداخل.',
    defaultSkillLabel: 'الجمع والطرح',
    visualTheme: 'gate',
    mapX: 81,
    mapY: 46,
    accentHex: '#0E7C66',
    surfaceTint: '#ECFDF5',
    propLabel: 'نقش البوابة',
  },
  {
    id: 2,
    title: 'جسر الكسور والأنماط',
    subtitle: 'عبور النهر الفيروزي',
    storyBrief:
      'بعض ألواح الجسر الخشبي مفقودة فوق النهر! كل إجابة صحيحة تثبّت لوحاً جديداً لتعبر بأمان إلى الضفة الأخرى.',
    defaultSkillLabel: 'الكسور والأنماط',
    visualTheme: 'bridge',
    mapX: 66.5,
    mapY: 46,
    accentHex: '#0284C7',
    surfaceTint: '#F0F9FF',
    propLabel: 'لوح الجسر',
  },
  {
    id: 3,
    title: 'كهف الضرب المضيء',
    subtitle: 'بلورات الكريستال اللامعة',
    storyBrief:
      'داخل الكهف المتلألئ تختبئ صناديق بلورية مقفلة بشيفرات الضرب. فك شيفرة كل صندوق لتضيء ممر الكهف.',
    defaultSkillLabel: 'الضرب الذهني',
    visualTheme: 'chests',
    mapX: 54.5,
    mapY: 51,
    accentHex: '#7C3AED',
    surfaceTint: '#F5F3FF',
    propLabel: 'صندوق الكريستال',
  },
  {
    id: 4,
    title: 'واحة القسمة العادلة',
    subtitle: 'توزيع المؤن بالتساوي',
    storyBrief:
      'قافلة المستكشفين في الواحة تحتاج لمساعدتك في تقسيم الجواهر والثمار بالتساوي دون أن يضيع شيء.',
    defaultSkillLabel: 'القسمة العادلة',
    visualTheme: 'oasis',
    mapX: 38.5,
    mapY: 62,
    accentHex: '#D97706',
    surfaceTint: '#FFFBEB',
    propLabel: 'سلّة الواحة',
  },
  {
    id: 5,
    title: 'قمة التحدي السحابية',
    subtitle: 'صعود الجبل الجليدي',
    storyBrief:
      'الطريق إلى القمة مليء بالمعادلات التي اختفى منها رقم سري. اكتشف الأرقام المفقودة لتتسلّق نحو السحاب.',
    defaultSkillLabel: 'المعادلات الناقصة',
    visualTheme: 'summit',
    mapX: 40,
    mapY: 26,
    accentHex: '#0F766E',
    surfaceTint: '#F0FDFA',
    propLabel: 'درجة القمة',
  },
  {
    id: 6,
    title: 'قلعة الكنز الذهبي',
    subtitle: 'الاختبار الختامي الكبير',
    storyBrief:
      'وصلت أخيراً إلى أبواب القلعة الذهبية! افتح الأقفال الخمسة المتنوعة لتكشف عن صندوق كنز الأرقام الأسطوري.',
    defaultSkillLabel: 'تحدي المهارات الشامل',
    visualTheme: 'vault',
    mapX: 19,
    mapY: 40,
    accentHex: '#B45309',
    surfaceTint: '#FEF3C7',
    propLabel: 'قفل القلعة',
  },
];

export const MAX_HEARTS = 3;
