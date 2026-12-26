import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Delete,
  Flame,
  Gem,
  HeartCrack,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { DIFFICULTY_CONFIG } from '../data/gameData';
import type {
  AvatarId,
  Difficulty,
  MathQuestion,
  StationConfig,
} from '../types/game';
import { StageScene } from './StageScene';

interface QuestArenaProps {
  station: StationConfig;
  questions: MathQuestion[];
  difficulty: Difficulty;
  avatarId: AvatarId;
  playerName: string;
  hearts: number;
  timerEnabled: boolean;
  onAnswerEvaluated: (payload: {
    question: MathQuestion;
    isCorrect: boolean;
    gemsAwarded: number;
    timedOut?: boolean;
  }) => void;
  onStationFinished: (summary: {
    correctCount: number;
    gemsEarned: number;
    mistakes: number;
  }) => void;
  onOutOfHearts: () => void;
  onUiClick: () => void;
}

const OPTION_LETTERS = ['أ', 'ب', 'ج', 'د'];

/**
 * ساحة التحدي والمغامرة التفاعلية:
 * تعرض المشهد الحي، المسألة الرياضية، خيارات تفاعلية أو إدخال رقمي سريع،
 * والتغذية الراجعة الفورية مع الشرح التعليمي خطوة بخطوة.
 */
export function QuestArena({
  station,
  questions,
  difficulty,
  avatarId,
  playerName,
  hearts,
  timerEnabled,
  onAnswerEvaluated,
  onStationFinished,
  onOutOfHearts,
  onUiClick,
}: QuestArenaProps) {
  const diffConfig = DIFFICULTY_CONFIG[difficulty];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [stageGems, setStageGems] = useState(0);
  const [streak, setStreak] = useState(0);
  const [recentGemBurst, setRecentGemBurst] = useState<number | null>(null);

  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [numericInput, setNumericInput] = useState('');
  const [feedbackState, setFeedbackState] = useState<
    'idle' | 'correct' | 'wrong' | 'timeout'
  >('idle');
  const [shakeKey, setShakeKey] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(diffConfig.secondsPerQuestion);

  const currentQuestion = questions[currentIndex];
  const isAnswered = feedbackState !== 'idle';

  // إعادة تهيئة المؤقت والمدخلات عند الانتقال لسؤال جديد
  useEffect(() => {
    setSelectedChoice(null);
    setNumericInput('');
    setFeedbackState('idle');
    setSecondsLeft(diffConfig.secondsPerQuestion);
  }, [currentIndex, diffConfig.secondsPerQuestion]);

  // معالجة انتهاء المؤقت إذا كان مفعلاً
  const handleTimeExpired = useCallback(() => {
    if (!currentQuestion || feedbackState !== 'idle') return;
    setFeedbackState('timeout');
    setMistakes((prev) => prev + 1);
    setStreak(0);
    setShakeKey((k) => k + 1);
    onAnswerEvaluated({
      question: currentQuestion,
      isCorrect: false,
      gemsAwarded: 0,
      timedOut: true,
    });
  }, [currentQuestion, feedbackState, onAnswerEvaluated]);

  // تشغيل المؤقت المرن عند تفعيله
  useEffect(() => {
    if (!timerEnabled || isAnswered || !currentQuestion) return;

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          handleTimeExpired();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timerEnabled, isAnswered, currentQuestion, handleTimeExpired]);

  // تقييم إجابة اللاعب
  const submitAnswer = useCallback(
    (value: number) => {
      if (!currentQuestion || feedbackState !== 'idle') return;
      setSelectedChoice(value);

      const isCorrect = value === currentQuestion.correctAnswer;
      if (isCorrect) {
        const nextStreak = streak + 1;
        const streakBonus = nextStreak >= 2 ? 5 : 0;
        const earned = diffConfig.gemsPerCorrect + streakBonus;

        setFeedbackState('correct');
        setSolvedCount((prev) => prev + 1);
        setStageGems((prev) => prev + earned);
        setStreak(nextStreak);
        setRecentGemBurst(earned);

        onAnswerEvaluated({
          question: currentQuestion,
          isCorrect: true,
          gemsAwarded: earned,
        });
      } else {
        setFeedbackState('wrong');
        setMistakes((prev) => prev + 1);
        setStreak(0);
        setRecentGemBurst(null);
        setShakeKey((k) => k + 1);

        onAnswerEvaluated({
          question: currentQuestion,
          isCorrect: false,
          gemsAwarded: 0,
        });
      }
    },
    [
      currentQuestion,
      feedbackState,
      streak,
      diffConfig.gemsPerCorrect,
      onAnswerEvaluated,
    ]
  );

  // الانتقال للتحدي التالي أو إنهاء المحطة
  const handleContinue = useCallback(() => {
    onUiClick();
    if (hearts <= 0) {
      onOutOfHearts();
      return;
    }

    const isLast = currentIndex + 1 >= questions.length;
    if (isLast) {
      onStationFinished({
        correctCount: solvedCount,
        gemsEarned: stageGems,
        mistakes,
      });
    } else {
      setRecentGemBurst(null);
      setCurrentIndex((prev) => prev + 1);
    }
  }, [
    onUiClick,
    hearts,
    onOutOfHearts,
    currentIndex,
    questions.length,
    onStationFinished,
    solvedCount,
    stageGems,
    mistakes,
  ]);

  // دعم اختصارات لوحة المفاتيح (1-4 للخيارات، الأرقام و Enter للإدخال والانتقال)
  useEffect(() => {
    if (!currentQuestion) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (isAnswered) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleContinue();
        }
        return;
      }

      if (currentQuestion.format === 'numeric_input') {
        if (/^[0-9]$/.test(e.key)) {
          setNumericInput((prev) => (prev.length < 4 ? prev + e.key : prev));
        } else if (e.key === 'Backspace') {
          setNumericInput((prev) => prev.slice(0, -1));
        } else if (e.key === 'Enter' && numericInput.trim().length > 0) {
          e.preventDefault();
          submitAnswer(Number(numericInput));
        }
      } else {
        const idx = ['1', '2', '3', '4'].indexOf(e.key);
        if (idx !== -1 && currentQuestion.choices[idx] !== undefined) {
          e.preventDefault();
          submitAnswer(currentQuestion.choices[idx]);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentQuestion, isAnswered, numericInput, submitAnswer, handleContinue]);

  if (!currentQuestion) return null;

  const timerPercent = Math.max(
    0,
    Math.min(100, (secondsLeft / diffConfig.secondsPerQuestion) * 100)
  );
  const timerLow = timerEnabled && secondsLeft <= 8 && !isAnswered;

  const handleNumericSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numericInput.trim() === '' || isAnswered) return;
    submitAnswer(Number(numericInput));
  };

  return (
    <main className="max-w-[980px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5 animate-fade-slide-up">
      {/* المشهد التفاعلي للمحطة وتحرك المغامر */}
      <StageScene
        station={station}
        avatarId={avatarId}
        playerName={playerName}
        solvedCount={solvedCount}
        totalQuestions={questions.length}
        recentGemBurst={recentGemBurst}
        lastOutcome={
          feedbackState === 'correct'
            ? 'correct'
            : feedbackState === 'idle'
              ? 'idle'
              : 'wrong'
        }
      />

      {/* شريط معلومات التحدي الحالي والمؤقت */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-sm">
        <div className="flex items-center gap-3 text-[#526273]">
          <span className="font-display font-bold text-[#1B2A38] tabular-nums">
            السؤال {currentIndex + 1} من {questions.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>{currentQuestion.skillLabel}</span>
          {streak >= 2 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-bold text-[#D97706] tabular-nums">
                <Flame className="w-4 h-4" aria-hidden="true" />
                سلسلة {streak} إجابات متتالية
              </span>
            </>
          )}
        </div>

        {timerEnabled && (
          <div className="flex items-center gap-2.5 min-w-[150px]">
            <Clock
              className={`w-4 h-4 shrink-0 ${
                timerLow ? 'text-[#DC2626]' : 'text-[#526273]'
              }`}
              aria-hidden="true"
            />
            <div className="flex-1 h-2 bg-[#E4DFD3] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ease-linear ${
                  timerLow ? 'bg-[#DC2626]' : 'bg-[#0E7C66]'
                }`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>
            <span
              className={`font-math text-xs font-bold tabular-nums w-8 text-left ${
                timerLow ? 'text-[#DC2626]' : 'text-[#1B2A38]'
              }`}
            >
              {secondsLeft}ث
            </span>
          </div>
        )}
      </div>

      {/* بطاقة السؤال التفاعلي */}
      <section
        key={shakeKey}
        className={`bg-white border border-[#E4DFD3] rounded-2xl p-6 sm:p-8 space-y-6 ${
          feedbackState === 'wrong' || feedbackState === 'timeout'
            ? 'animate-shake-gentle'
            : ''
        }`}
      >
        {/* السياق القصصي للغز */}
        <p className="text-base sm:text-lg text-[#334155] font-medium leading-relaxed">
          {currentQuestion.storyPrompt}
        </p>

        {/* عرض المسألة الرياضية بوضوح وتباين عالٍ */}
        <div
          dir={currentQuestion.isLtrEquation ? 'ltr' : 'rtl'}
          className="bg-[#FCFBF7] border border-[#E4DFD3] rounded-xl py-7 px-5 text-center"
        >
          <div className="font-math font-bold text-3xl sm:text-5xl tracking-wide text-[#1B2A38] tabular-nums select-all">
            {currentQuestion.equationDisplay}
          </div>
          {currentQuestion.format === 'missing_number' && (
            <p
              dir="rtl"
              className="text-xs text-[#526273] mt-3 font-sans"
            >
              أكمل المعادلة باختيار الرقم المناسب مكان [ ؟ ]
            </p>
          )}
        </div>

        {/* منطقة الإجابة: إما 4 خيارات تفاعلية أو إدخال رقمي سريع */}
        {currentQuestion.format === 'numeric_input' ? (
          <form onSubmit={handleNumericSubmit} className="space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <label htmlFor="math-numeric-answer" className="sr-only">
                  اكتب الإجابة الرقمية
                </label>
                <input
                  id="math-numeric-answer"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  disabled={isAnswered}
                  value={numericInput}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/[^0-9]/g, '').slice(0, 4);
                    setNumericInput(cleaned);
                  }}
                  placeholder="اكتب الناتج هنا..."
                  className="w-full min-h-[54px] px-5 py-3 text-center font-math font-bold text-2xl bg-[#FCFBF7] border-2 border-[#D9D3C5] rounded-xl text-[#1B2A38] focus:outline-none focus:border-[#0E7C66] disabled:opacity-70"
                />
              </div>

              <button
                type="submit"
                disabled={isAnswered || numericInput.trim() === ''}
                className="min-h-[54px] px-7 py-3 bg-[#0E7C66] text-white font-display font-extrabold text-base rounded-xl hover:bg-[#0A6452] disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C66]"
              >
                تحقق من الإجابة
              </button>
            </div>

            {/* لوحة أرقام لمسية سريعة لسهولة الحل على الجوال والتابلت */}
            {!isAnswered && (
              <div
                dir="ltr"
                className="grid grid-cols-6 sm:grid-cols-11 gap-2 pt-1"
                aria-label="لوحة الأرقام السريعة"
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => {
                      onUiClick();
                      setNumericInput((prev) =>
                        prev.length < 4 ? prev + String(digit) : prev
                      );
                    }}
                    className="min-h-[44px] rounded-lg bg-[#FCFBF7] border border-[#E4DFD3] font-math font-bold text-lg text-[#1B2A38] hover:bg-[#F0FAF7] hover:border-[#0E7C66] active:scale-95 transition-all"
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    onUiClick();
                    setNumericInput((prev) => prev.slice(0, -1));
                  }}
                  aria-label="مسح آخر رقم"
                  className="min-h-[44px] rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] flex items-center justify-center hover:bg-[#FEE2E2] active:scale-95 transition-all col-span-2 sm:col-span-1"
                >
                  <Delete className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </form>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {currentQuestion.choices.map((choice, idx) => {
              const isSelected = selectedChoice === choice;
              const isCorrectOption = choice === currentQuestion.correctAnswer;

              let buttonStyle =
                'bg-[#FCFBF7] border-[#DDD6C6] text-[#1B2A38] hover:border-[#0E7C66] hover:bg-[#F0FAF7]';

              if (isAnswered) {
                if (isCorrectOption) {
                  buttonStyle =
                    'bg-[#ECFDF5] border-[#0E7C66] text-[#065F46] ring-2 ring-[#0E7C66]/30';
                } else if (isSelected && !isCorrectOption) {
                  buttonStyle =
                    'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                } else {
                  buttonStyle =
                    'bg-[#F8F6F0] border-[#E4DFD3] text-[#94A3B8] opacity-70';
                }
              }

              return (
                <button
                  key={`${currentQuestion.id}-${choice}`}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => submitAnswer(choice)}
                  className={`group flex items-center justify-between gap-4 min-h-[64px] px-5 py-3.5 rounded-xl border-2 text-right transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C66] ${
                    !isAnswered ? 'cursor-pointer active:scale-[0.98]' : ''
                  } ${buttonStyle}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-white border border-[#E4DFD3] flex items-center justify-center font-display font-bold text-sm text-[#526273] shrink-0">
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="text-xs text-[#526273] hidden sm:inline">
                      {station.propLabel}
                    </span>
                  </span>

                  <span
                    dir="ltr"
                    className="font-math font-bold text-2xl sm:text-3xl tabular-nums"
                  >
                    {choice}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* بطاقة التغذية الراجعة الفورية والشرح التعليمي خطوة بخطوة */}
      {feedbackState === 'correct' && (
        <section
          role="status"
          aria-live="polite"
          className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-pop-celebrate"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#0E7C66] text-white flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display font-extrabold text-lg text-[#065F46]">
                  إجابة صحيحة!
                </h3>
                {recentGemBurst !== null && (
                  <span className="inline-flex items-center gap-1 text-sm font-math font-bold text-[#B45309] tabular-nums">
                    <Gem className="w-4 h-4" aria-hidden="true" />+
                    {recentGemBurst} جوهرة
                  </span>
                )}
              </div>
              <p className="text-sm sm:text-base text-[#065F46]/90 mt-1">
                {currentQuestion.successStory}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleContinue}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 bg-[#0E7C66] text-white font-display font-bold text-sm sm:text-base rounded-xl hover:bg-[#0A6452] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C66]"
          >
            <span>
              {currentIndex + 1 >= questions.length
                ? 'عرض نتيجة المحطة'
                : 'التحدي التالي'}
            </span>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
        </section>
      )}

      {(feedbackState === 'wrong' || feedbackState === 'timeout') && (
        <section
          role="status"
          aria-live="polite"
          className="bg-[#FFFBEB] border border-[#FCD34D] rounded-2xl p-5 sm:p-6 space-y-4 animate-fade-slide-up"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-[#FDE68A]">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] flex items-center justify-center shrink-0">
                {feedbackState === 'timeout' ? (
                  <HelpCircle className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <HeartCrack className="w-5 h-5" aria-hidden="true" />
                )}
              </div>
              <div>
                <h3 className="font-display font-extrabold text-lg text-[#92400E]">
                  {feedbackState === 'timeout'
                    ? 'انتهى الوقت — لا بأس، لنتعلّم الحل معاً!'
                    : 'محاولة شجاعة! خسر المغامر قلباً واحداً — إليك الحل ببساطة:'}
                </h3>
                <p className="text-xs sm:text-sm text-[#78350F] mt-0.5">
                  {currentQuestion.explanationTitle}
                </p>
              </div>
            </div>
            <div className="font-display font-bold text-sm text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg px-3.5 py-1.5 whitespace-nowrap self-start sm:self-center">
              {currentQuestion.explanationSummary}
            </div>
          </div>

          {/* خطوات الشرح التعليمي المبسّط */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#92400E]">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>خطوات الوصول إلى الحل:</span>
            </div>
            <ol className="space-y-2 pr-1">
              {currentQuestion.explanationSteps.map((step, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2.5 text-sm sm:text-[15px] text-[#1B2A38] leading-relaxed"
                >
                  <span className="w-6 h-6 rounded-full bg-white border border-[#F59E0B] text-[#B45309] font-math font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-[#78350F] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
              <span>
                {hearts > 0
                  ? `متبقي لديك ${hearts} من القلوب، يمكنك إكمال الرحلة بثقة!`
                  : 'نفدت قلوب هذه المحطة — يمكنك إعادتها الآن بطاقة كاملة.'}
              </span>
            </p>
            <button
              type="button"
              onClick={handleContinue}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 bg-[#1B2A38] text-white font-display font-bold text-sm sm:text-base rounded-xl hover:bg-[#0F172A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A38]"
            >
              <span>
                {hearts > 0
                  ? currentIndex + 1 >= questions.length
                    ? 'فهمت، اعرض النتيجة'
                    : 'فهمت، أكمل المحاولة'
                  : 'فهمت، متابعة'}
              </span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
