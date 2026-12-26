import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Compass,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  AVATAR_OPTIONS,
  DIFFICULTY_CONFIG,
  FOCUS_OPTIONS,
  GAME_ASSETS,
} from '../data/gameData';
import type {
  AvatarId,
  ChallengeFocus,
  Difficulty,
} from '../types/game';
import { AvatarPortrait } from './AvatarPortrait';

interface StartScreenProps {
  initialName: string;
  initialAvatar: AvatarId;
  initialDifficulty: Difficulty;
  initialFocus: ChallengeFocus;
  initialTimerEnabled: boolean;
  hasSavedJourney: boolean;
  savedGems: number;
  savedCompletedStations: number;
  onStartNew: (config: {
    playerName: string;
    avatarId: AvatarId;
    difficulty: Difficulty;
    focus: ChallengeFocus;
    timerEnabled: boolean;
  }) => void;
  onContinueSaved: () => void;
  onUiClick: () => void;
}

/**
 * شاشة البداية وإعداد المغامر: القصة، اختيار الشخصية، المستوى، ونوع التحديات
 */
export function StartScreen({
  initialName,
  initialAvatar,
  initialDifficulty,
  initialFocus,
  initialTimerEnabled,
  hasSavedJourney,
  savedGems,
  savedCompletedStations,
  onStartNew,
  onContinueSaved,
  onUiClick,
}: StartScreenProps) {
  const [playerName, setPlayerName] = useState(initialName);
  const [avatarId, setAvatarId] = useState<AvatarId>(initialAvatar);
  const [difficulty, setDifficulty] = useState<Difficulty>(initialDifficulty);
  const [focus, setFocus] = useState<ChallengeFocus>(initialFocus);
  const [timerEnabled, setTimerEnabled] = useState(initialTimerEnabled);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = playerName.trim() || 'المغامر الشجاع';
    onStartNew({
      playerName: cleanedName,
      avatarId,
      difficulty,
      focus,
      timerEnabled,
    });
  };

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-10 animate-fade-slide-up">
      {/* شريط متابعة الرحلة المحفوظة إذا وجد تقدم سابق في localStorage */}
      {hasSavedJourney && (
        <section
          aria-label="متابعة المغامرة المحفوظة"
          className="mb-6 bg-white border border-[#E4DFD3] rounded-2xl p-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5">
            <AvatarPortrait avatarId={initialAvatar} size="md" />
            <div>
              <h2 className="font-display font-bold text-base text-[#1B2A38]">
                مرحباً بعودتك يا {initialName}! رحلتك السابقة محفوظة
              </h2>
              <p className="text-sm text-[#526273] mt-0.5 tabular-nums">
                أنجزت {savedCompletedStations} من 6 محطات · جمعت {savedGems} جوهرة
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onContinueSaved}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#0E7C66] text-white font-display font-bold text-sm rounded-xl hover:bg-[#0A6452] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C66]"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            متابعة الرحلة المحفوظة
          </button>
        </section>
      )}

      {/* تخطيط متوازن من عمودين على سطح المكتب يتمدد بارتفاع موحد */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* العمود الأيمن: المشهد التوضيحي وقصة المغامرة */}
        <section className="lg:col-span-5 flex flex-col bg-white border border-[#E4DFD3] rounded-2xl overflow-hidden">
          <div className="relative flex-1 min-h-[240px] lg:min-h-[360px] bg-[#E8EFEA] overflow-hidden">
            {!heroImgFailed ? (
              <img
                src={GAME_ASSETS.heroBanner}
                alt="جزيرة رحلة كنز الأرقام الممتدة من بوابة الغابة حتى قلعة الكنز الذهبي"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#0E7C66] to-[#0F4C5C] text-white">
                <Compass className="w-16 h-16 mb-3 opacity-90" aria-hidden="true" />
                <span className="font-display font-bold text-xl">
                  جزيرة كنز الأرقام
                </span>
              </div>
            )}
            {/* طبقة تدرج لوني مدروسة لضمان تباين النص فوق الصورة */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#13222E]/90 via-[#13222E]/35 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-6 text-white">
              <p className="text-xs font-medium text-[#FDE68A] mb-1.5">
                مغامرة تعليمية تفاعلية عبر 6 محطات
              </p>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl leading-snug">
                اكتشف سر قلعة الكنز بقوة الأرقام
              </h1>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <p className="text-[15px] leading-relaxed text-[#334155]">
              تبدأ رحلتك من <strong className="text-[#1B2A38]">بوابة الغابة</strong>{' '}
              مروراً بجسر الكسور، وكهف الضرب المضيء، وواحة القسمة، وقمة التحدي
              حتى تصل إلى <strong className="text-[#B45309]">قلعة الكنز الذهبي</strong>.
              كل مسألة تحلّها تفتح لك الطريق، وتمنحك الجواهر والنجوم، وإن أخطأت
              فستجد شرحاً فورياً مبسطاً خطوة بخطوة.
            </p>

            <div className="pt-3 border-t border-[#ECE7DC] grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="font-math font-bold text-xl text-[#0E7C66] tabular-nums">
                  6
                </div>
                <div className="text-xs text-[#526273] mt-0.5">محطات مشوّقة</div>
              </div>
              <div className="border-x border-[#ECE7DC]">
                <div className="font-math font-bold text-xl text-[#D97706] tabular-nums">
                  18
                </div>
                <div className="text-xs text-[#526273] mt-0.5">نجمة للجمع</div>
              </div>
              <div>
                <div className="font-math font-bold text-xl text-[#0284C7] tabular-nums">
                  100%
                </div>
                <div className="text-xs text-[#526273] mt-0.5">شرح فوري</div>
              </div>
            </div>
          </div>
        </section>

        {/* العمود الأيسر: إعداد شخصية المغامر والمستوى والانطلاق */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-[#E4DFD3] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6"
        >
          <div className="space-y-6">
            <div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1B2A38]">
                جهّز مغامرك للرحلة
              </h2>
              <p className="text-sm text-[#526273] mt-1">
                اختر اسمك وشخصيتك ومستوى التحدي المناسب قبل الانطلاق على الخريطة.
              </p>
            </div>

            {/* اسم المغامر */}
            <div>
              <label
                htmlFor="explorer-name"
                className="block text-sm font-bold text-[#1B2A38] mb-2"
              >
                اسم المغامر
              </label>
              <input
                id="explorer-name"
                type="text"
                maxLength={24}
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="اكتب اسمك هنا..."
                className="w-full min-h-[46px] px-4 py-2.5 bg-[#FCFBF7] border border-[#D9D3C5] rounded-xl text-[#1B2A38] text-base font-medium focus:outline-none focus:border-[#0E7C66] focus:ring-2 focus:ring-[#0E7C66]/20 transition-colors"
              />
            </div>

            {/* اختيار الشخصية */}
            <div>
              <span className="block text-sm font-bold text-[#1B2A38] mb-2.5">
                اختر شخصيتك
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {AVATAR_OPTIONS.map((option) => {
                  const selected = avatarId === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        onUiClick();
                        setAvatarId(option.id);
                      }}
                      aria-pressed={selected}
                      className={`relative flex sm:flex-col items-center gap-3 sm:gap-2 p-3.5 rounded-xl border text-right sm:text-center transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#0E7C66] ${
                        selected
                          ? 'bg-[#F0FAF7] border-[#0E7C66] ring-1 ring-[#0E7C66]'
                          : 'bg-[#FCFBF7] border-[#E4DFD3] hover:border-[#C5BEB0]'
                      }`}
                    >
                      {selected && (
                        <span
                          className="absolute top-2.5 left-2.5 w-5 h-5 rounded-full bg-[#0E7C66] text-white flex items-center justify-center"
                          aria-hidden="true"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                      <AvatarPortrait avatarId={option.id} size="lg" />
                      <div>
                        <div className="font-display font-bold text-sm text-[#1B2A38]">
                          {option.name}
                        </div>
                        <div className="text-xs text-[#526273] mt-0.5">
                          {option.role}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* اختيار مستوى الصعوبة */}
            <div>
              <span className="block text-sm font-bold text-[#1B2A38] mb-2.5">
                مستوى الصعوبة
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(Object.keys(DIFFICULTY_CONFIG) as Difficulty[]).map((key) => {
                  const cfg = DIFFICULTY_CONFIG[key];
                  const selected = difficulty === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        onUiClick();
                        setDifficulty(key);
                      }}
                      aria-pressed={selected}
                      className={`p-3.5 rounded-xl border text-right transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#0E7C66] ${
                        selected
                          ? 'bg-[#F0FAF7] border-[#0E7C66] ring-1 ring-[#0E7C66]'
                          : 'bg-[#FCFBF7] border-[#E4DFD3] hover:border-[#C5BEB0]'
                      }`}
                    >
                      <div className="font-display font-bold text-sm text-[#1B2A38]">
                        {cfg.label}
                      </div>
                      <div className="text-xs text-[#526273] mt-1 leading-relaxed">
                        {cfg.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* نوع التحديات الرياضية + المؤقت */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-8">
                <span className="block text-sm font-bold text-[#1B2A38] mb-2">
                  نوع التحديات المفضّلة
                </span>
                <div className="flex flex-wrap gap-2">
                  {FOCUS_OPTIONS.map((item) => {
                    const selected = focus === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onUiClick();
                          setFocus(item.id);
                        }}
                        aria-pressed={selected}
                        className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#0E7C66] ${
                          selected
                            ? 'bg-[#1B2A38] text-white border-[#1B2A38]'
                            : 'bg-[#FCFBF7] text-[#334155] border-[#E4DFD3] hover:border-[#B9B2A3]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="md:col-span-4">
                <span className="block text-sm font-bold text-[#1B2A38] mb-2">
                  مؤقت الأسئلة
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onUiClick();
                    setTimerEnabled((prev) => !prev);
                  }}
                  aria-pressed={timerEnabled}
                  className={`w-full min-h-[40px] px-3.5 py-2 rounded-lg border text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#0E7C66] ${
                    timerEnabled
                      ? 'bg-[#FFFBEB] text-[#B45309] border-[#FCD34D]'
                      : 'bg-[#FCFBF7] text-[#526273] border-[#E4DFD3]'
                  }`}
                >
                  <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{timerEnabled ? 'مؤقت نشط (مرن)' : 'بدون مؤقت زمني'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* زر البدء الأساسي */}
          <div className="pt-4 border-t border-[#ECE7DC] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-[#526273]">
              <Sparkles className="w-4 h-4 text-[#D97706] shrink-0" aria-hidden="true" />
              <span>يُحفظ تقدمك تلقائياً في المتصفح مع مؤثرات صوتية تفاعلية.</span>
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[50px] px-8 py-3 bg-[#0E7C66] text-white font-display font-extrabold text-base rounded-xl hover:bg-[#0A6452] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C66]"
            >
              <span>انطلق في المغامرة</span>
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
