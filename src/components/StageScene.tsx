import {
  Check,
  Flag,
  Gem,
  KeyRound,
  Lock,
  Mountain,
  Sparkles,
  Trees,
} from 'lucide-react';
import type { AvatarId, StationConfig } from '../types/game';
import { AvatarPortrait } from './AvatarPortrait';

interface StageSceneProps {
  station: StationConfig;
  avatarId: AvatarId;
  playerName: string;
  solvedCount: number;
  totalQuestions: number;
  recentGemBurst: number | null;
  lastOutcome: 'idle' | 'correct' | 'wrong';
}

const SCENE_BACKDROPS: Record<
  StationConfig['visualTheme'],
  { gradient: string; trackBg: string; propIcon: typeof Trees }
> = {
  gate: {
    gradient: 'from-[#0E5A4A] via-[#12735E] to-[#1E8E72]',
    trackBg: 'bg-white/15',
    propIcon: Trees,
  },
  bridge: {
    gradient: 'from-[#0C4A6E] via-[#0369A1] to-[#0284C7]',
    trackBg: 'bg-[#F59E0B]/20',
    propIcon: Sparkles,
  },
  chests: {
    gradient: 'from-[#3B1D6A] via-[#5B21B6] to-[#6D28D9]',
    trackBg: 'bg-white/15',
    propIcon: Gem,
  },
  oasis: {
    gradient: 'from-[#92400E] via-[#B45309] to-[#D97706]',
    trackBg: 'bg-white/15',
    propIcon: Sparkles,
  },
  summit: {
    gradient: 'from-[#134E4A] via-[#0F766E] to-[#0D9488]',
    trackBg: 'bg-white/15',
    propIcon: Mountain,
  },
  vault: {
    gradient: 'from-[#78350F] via-[#92400E] to-[#B45309]',
    trackBg: 'bg-[#FDE68A]/20',
    propIcon: KeyRound,
  },
};

/**
 * المشهد التفاعلي للمحطة داخل ساحة التحدي:
 * يُظهر تقدّم المغامر خطوة بخطوة وتفاعل عناصر المحطة (ألواح الجسر، صناديق الكهف، الأقفال...)
 */
export function StageScene({
  station,
  avatarId,
  playerName,
  solvedCount,
  totalQuestions,
  recentGemBurst,
  lastOutcome,
}: StageSceneProps) {
  const visual = SCENE_BACKDROPS[station.visualTheme];
  const progressRatio = Math.min(1, solvedCount / Math.max(1, totalQuestions));
  // التحرك في الواجهة العربية من اليمين (8%) إلى اليسار (88%)
  const avatarRightPercent = 8 + progressRatio * 78;

  return (
    <div
      className={`relative rounded-2xl bg-gradient-to-l ${visual.gradient} text-white p-5 sm:p-6 overflow-hidden`}
    >
      {/* زخرفة هندسية خفيفة في الخلفية بدون تشويش على القراءة */}
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, rgba(255,255,255,0.45) 0%, transparent 45%), radial-gradient(circle at 85% 80%, rgba(253,230,138,0.4) 0%, transparent 50%)',
        }}
        aria-hidden="true"
      />

      {/* ترويسة المشهد */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-5">
        <div>
          <p className="text-xs text-white/80 font-medium">
            المحطة {station.id} من 6 · {station.subtitle}
          </p>
          <h2 className="font-display font-extrabold text-xl sm:text-2xl leading-tight">
            {station.title}
          </h2>
        </div>

        <div className="text-left text-xs sm:text-sm font-medium text-white/95 tabular-nums">
          <span>
            تقدّم {playerName}: {solvedCount} / {totalQuestions}
          </span>
        </div>
      </div>

      {/* مسار التقدم التفاعلي مع شخصية المغامر وعناصر المحطة (الألواح / الصناديق / الأقفال) */}
      <div className="relative z-10 pt-10 pb-2">
        {/* شخصية المغامر تتحرك من اليمين إلى اليسار مع كل إجابة صحيحة */}
        <div
          style={{ right: `${avatarRightPercent}%` }}
          className="absolute top-0 translate-x-1/2 transition-all duration-500 ease-out z-20"
        >
          <div className="relative">
            {recentGemBurst !== null && (
              <span
                key={`${solvedCount}-${recentGemBurst}`}
                className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap font-math font-bold text-xs text-[#FDE68A] drop-shadow animate-gem-rise"
              >
                +{recentGemBurst} جوهرة
              </span>
            )}
            <div
              className={`transition-transform duration-200 ${
                lastOutcome === 'correct' ? '-translate-y-1.5 scale-105' : ''
              }`}
            >
              <AvatarPortrait
                avatarId={avatarId}
                size="md"
                className="border-2 border-white shadow-md ring-2 ring-[#FDE68A]/80"
              />
            </div>
          </div>
        </div>

        {/* شريط العقبات / المحطات الفرعية داخل المشهد */}
        <div
          className={`relative mt-4 rounded-xl p-2.5 sm:p-3 ${visual.trackBg} border border-white/15`}
        >
          <div className="grid grid-cols-5 gap-2 sm:gap-3 items-center">
            {Array.from({ length: totalQuestions }).map((_, idx) => {
              const isSolved = idx < solvedCount;
              const isCurrent = idx === solvedCount;

              // ارتفاع متدرج لمحطة القمة الجبلية لإظهار الصعود بصرياً
              const summitOffset =
                station.visualTheme === 'summit' ? -(idx * 2) : 0;

              return (
                <div
                  key={idx}
                  style={{ transform: `translateY(${summitOffset}px)` }}
                  className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg border transition-all duration-300 ${
                    isSolved
                      ? 'bg-[#FDE68A] text-[#1B2A38] border-[#FCD34D] shadow-sm'
                      : isCurrent
                        ? 'bg-white/20 text-white border-white/60'
                        : 'bg-black/15 text-white/60 border-white/15 border-dashed'
                  }`}
                >
                  <div className="flex items-center justify-center mb-0.5">
                    {isSolved ? (
                      <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                    ) : idx === totalQuestions - 1 ? (
                      <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                    )}
                  </div>
                  <span className="text-[11px] font-bold leading-none whitespace-nowrap">
                    {station.propLabel} {idx + 1}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
