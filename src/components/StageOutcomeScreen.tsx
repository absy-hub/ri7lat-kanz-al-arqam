import {
  ArrowLeft,
  Gem,
  Heart,
  Map as MapIcon,
  RotateCcw,
  Star,
  Trophy,
} from 'lucide-react';
import { ADVENTURE_STATIONS } from '../data/gameData';
import type { AvatarId, StageOutcome } from '../types/game';
import { AvatarPortrait } from './AvatarPortrait';
import { ConfettiBurst } from './ConfettiBurst';

interface StageCompleteProps {
  mode: 'complete';
  outcome: StageOutcome;
  playerName: string;
  avatarId: AvatarId;
  onNext: () => void;
  onReplay: () => void;
}

interface OutOfHeartsProps {
  mode: 'retry';
  stationId: number;
  playerName: string;
  avatarId: AvatarId;
  onReplay: () => void;
  onReturnToMap: () => void;
}

type StageOutcomeScreenProps = StageCompleteProps | OutOfHeartsProps;

/**
 * شاشة إتمام المحطة (عرض النجوم وفتح المحطة التالية) أو شاشة استعادة الطاقة عند نفاد القلوب
 */
export function StageOutcomeScreen(props: StageOutcomeScreenProps) {
  if (props.mode === 'retry') {
    const station =
      ADVENTURE_STATIONS.find((s) => s.id === props.stationId) ??
      ADVENTURE_STATIONS[0];

    return (
      <main className="max-w-[680px] mx-auto px-4 sm:px-6 py-10 sm:py-14 animate-fade-slide-up">
        <section className="bg-white border border-[#E4DFD3] rounded-2xl p-7 sm:p-10 text-center space-y-6">
          <div className="flex flex-col items-center gap-3">
            <AvatarPortrait avatarId={props.avatarId} size="xl" />
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#DC2626]">
              <Heart className="w-4 h-4" aria-hidden="true" />
              <span>نفدت قلوب الطاقة في هذه المحاولة</span>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1B2A38]">
              استراحة قصيرة يا {props.playerName}!
            </h1>
            <p className="text-base text-[#475569] leading-relaxed max-w-md mx-auto">
              كل خطأ تعلّمت منه خطوة نحو الإتقان. طاقتك جاهزة للعودة بالكامل في
              محطة <strong className="text-[#1B2A38]">{station.title}</strong>!
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={props.onReplay}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 bg-[#0E7C66] text-white font-display font-extrabold text-base rounded-xl hover:bg-[#0A6452] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>أعد المحطة بطاقة كاملة</span>
            </button>
            <button
              type="button"
              onClick={props.onReturnToMap}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 bg-[#FCFBF7] text-[#1B2A38] border border-[#E4DFD3] font-display font-bold text-sm rounded-xl hover:bg-[#F3EFE4] transition-colors whitespace-nowrap"
            >
              <MapIcon className="w-4 h-4 text-[#0E7C66]" aria-hidden="true" />
              <span>العودة إلى الخريطة</span>
            </button>
          </div>
        </section>
      </main>
    );
  }

  const { outcome, playerName, avatarId, onNext, onReplay } = props;
  const station =
    ADVENTURE_STATIONS.find((s) => s.id === outcome.stationId) ??
    ADVENTURE_STATIONS[0];
  const nextStation = ADVENTURE_STATIONS.find(
    (s) => s.id === outcome.stationId + 1
  );

  return (
    <main className="max-w-[720px] mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-pop-celebrate">
      <ConfettiBurst active={true} count={24} />

      <section className="bg-white border border-[#E4DFD3] rounded-2xl p-7 sm:p-10 text-center space-y-6">
        {/* شخصية المغامر والنجوم المكتسبة */}
        <div className="flex flex-col items-center gap-4">
          <AvatarPortrait
            avatarId={avatarId}
            size="xl"
            className="ring-4 ring-[#FDE68A]"
          />

          <div
            className="flex items-center justify-center gap-2"
            aria-label={`حصلت على ${outcome.starsEarned} من 3 نجوم`}
          >
            {Array.from({ length: 3 }).map((_, idx) => {
              const earned = idx < outcome.starsEarned;
              return (
                <Star
                  key={idx}
                  className={`w-10 h-10 transition-transform ${
                    earned
                      ? 'text-[#F59E0B] fill-[#F59E0B] scale-105'
                      : 'text-[#CBD5E1] fill-transparent'
                  }`}
                  aria-hidden="true"
                />
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#0E7C66]">
            اكتملت المحطة {station.id} بنجاح
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1B2A38]">
            أحسنت يا {playerName}! تجاوزت {station.title}
          </h1>
          <p className="text-sm sm:text-base text-[#475569] max-w-lg mx-auto leading-relaxed">
            {outcome.isFinalStation
              ? 'لقد فتحت جميع أقفال القلعة الذهبية! صندوق كنز الأرقام ينتظرك الآن.'
              : outcome.unlockedNextStation && nextStation
                ? `انفتح الطريق الآن نحو المحطة التالية: ${nextStation.title}.`
                : 'عمل رائع! يمكنك المتابعة على خريطة المغامرة أو تحسين نتيجتك.'}
          </p>
        </div>

        {/* ملخص أرقام المحطة بنمط نظيف */}
        <div className="grid grid-cols-3 gap-3 py-5 border-y border-[#ECE7DC]">
          <div>
            <div className="inline-flex items-center justify-center gap-1 font-math font-bold text-2xl text-[#D97706] tabular-nums">
              <Gem className="w-5 h-5" aria-hidden="true" />+{outcome.gemsEarned}
            </div>
            <div className="text-xs text-[#526273] mt-1">جواهر المحطة</div>
          </div>
          <div className="border-x border-[#ECE7DC]">
            <div className="font-math font-bold text-2xl text-[#0E7C66] tabular-nums">
              {outcome.accuracy}%
            </div>
            <div className="text-xs text-[#526273] mt-1">دقة الإجابات</div>
          </div>
          <div>
            <div className="font-math font-bold text-2xl text-[#1B2A38] tabular-nums">
              {outcome.correctCount}/{outcome.totalQuestions}
            </div>
            <div className="text-xs text-[#526273] mt-1">إجابات صحيحة</div>
          </div>
        </div>

        {/* أزرار الانتقال */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onNext}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[50px] px-7 py-3 text-white font-display font-extrabold text-base rounded-xl transition-colors whitespace-nowrap ${
              outcome.isFinalStation
                ? 'bg-[#D97706] hover:bg-[#B45309]'
                : 'bg-[#0E7C66] hover:bg-[#0A6452]'
            }`}
          >
            {outcome.isFinalStation ? (
              <>
                <Trophy className="w-5 h-5" aria-hidden="true" />
                <span>افتح صندوق الكنز الذهبي</span>
              </>
            ) : (
              <>
                <span>الانتقال إلى خريطة المغامرة</span>
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onReplay}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 bg-[#FCFBF7] text-[#1B2A38] border border-[#E4DFD3] font-display font-bold text-sm rounded-xl hover:bg-[#F3EFE4] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>إعادة المحطة لتحسين النجوم</span>
          </button>
        </div>
      </section>
    </main>
  );
}
