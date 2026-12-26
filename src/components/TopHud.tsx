import {
  Compass,
  Gem,
  Heart,
  Map as MapIcon,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ADVENTURE_STATIONS, MAX_HEARTS } from '../data/gameData';
import type { ScreenMode } from '../types/game';

interface TopHudProps {
  screen: ScreenMode;
  totalGems: number;
  hearts: number;
  currentStationId: number;
  soundMuted: boolean;
  hasStarted: boolean;
  onToggleSound: () => void;
  onGoToMap: () => void;
  onRequestReset: () => void;
  onGoHome: () => void;
}

/**
 * الشريط العلوي الثابت (HUD) يعرض هوية اللعبة، الجواهر، القلوب، المحطة الحالية، وأزرار التحكم
 */
export function TopHud({
  screen,
  totalGems,
  hearts,
  currentStationId,
  soundMuted,
  hasStarted,
  onToggleSound,
  onGoToMap,
  onRequestReset,
  onGoHome,
}: TopHudProps) {
  const station =
    ADVENTURE_STATIONS.find((s) => s.id === currentStationId) ??
    ADVENTURE_STATIONS[0];
  const showHudMetrics = screen !== 'START';

  return (
    <header className="sticky top-0 z-40 bg-[#FCFBF7]/95 backdrop-blur-sm border-b border-[#E4DFD3]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* المنطقة الأولى: الشعار واسم المغامرة في سطر واحد */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C66] rounded-lg whitespace-nowrap shrink-0 group"
          title="العودة إلى الشاشة الرئيسية"
        >
          <span className="w-9 h-9 rounded-lg bg-[#0E7C66] text-white flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105">
            <Compass className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-[#1B2A38]">
            رحلة كنز الأرقام
          </span>
        </button>

        {/* المنطقة الثانية: مؤشرات الرحلة المباشرة (نصوص نظيفة بدون كبسولات مزدحمة) */}
        {showHudMetrics && (
          <div
            className="hidden md:flex items-center gap-6 text-sm text-[#1B2A38]"
            aria-label="حالة المغامرة"
          >
            {/* عداد الجواهر */}
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <Gem className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
              <span className="font-math font-bold text-base tabular-nums">
                {totalGems}
              </span>
              <span className="text-[#526273] text-xs">جوهرة</span>
            </div>

            <span className="text-[#D4CEBF]" aria-hidden="true">
              /
            </span>

            {/* عداد القلوب والطاقة */}
            <div
              className="flex items-center gap-1.5 whitespace-nowrap"
              aria-label={`الطاقة المتبقية ${hearts} من ${MAX_HEARTS}`}
            >
              <div className="flex items-center gap-0.5" aria-hidden="true">
                {Array.from({ length: MAX_HEARTS }).map((_, index) => {
                  const active = index < hearts;
                  return (
                    <Heart
                      key={index}
                      className={`w-4 h-4 transition-transform duration-150 ${
                        active
                          ? 'text-[#E11D48] fill-[#E11D48]'
                          : 'text-[#CBD5E1] fill-transparent'
                      }`}
                    />
                  );
                })}
              </div>
              <span className="font-math text-xs font-semibold text-[#526273] tabular-nums">
                {hearts}/{MAX_HEARTS}
              </span>
            </div>

            <span className="text-[#D4CEBF]" aria-hidden="true">
              /
            </span>

            {/* مؤشر المحطة الحالية */}
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-xs text-[#526273]">المحطة:</span>
              <span className="font-display font-bold text-sm text-[#0E7C66]">
                {station.id}. {station.title}
              </span>
            </div>
          </div>
        )}

        {/* المنطقة الثالثة: أزرار التحكم التفاعلية */}
        <div className="flex items-center gap-2 shrink-0">
          {/* عرض مختصر للجواهر والقلوب على الجوال فقط أثناء اللعب */}
          {showHudMetrics && (
            <div className="flex md:hidden items-center gap-2.5 pl-2 text-xs font-math font-bold text-[#1B2A38] tabular-nums">
              <span className="flex items-center gap-1">
                <Gem className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
                {totalGems}
              </span>
              <span className="flex items-center gap-0.5">
                <Heart
                  className="w-3.5 h-3.5 text-[#E11D48] fill-[#E11D48]"
                  aria-hidden="true"
                />
                {hearts}
              </span>
            </div>
          )}

          {/* زر خريطة الرحلة */}
          {hasStarted && screen !== 'MAP' && (
            <button
              type="button"
              onClick={onGoToMap}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 sm:px-3.5 py-2 text-sm font-medium text-[#1B2A38] bg-white border border-[#E4DFD3] rounded-lg hover:bg-[#F3EFE4] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0E7C66]"
              title="الانتقال إلى خريطة المغامرة"
            >
              <MapIcon className="w-4 h-4 text-[#0E7C66]" aria-hidden="true" />
              <span className="hidden sm:inline">خريطة الرحلة</span>
            </button>
          )}

          {/* زر تشغيل / كتم الصوت */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundMuted}
            aria-label={soundMuted ? 'تشغيل المؤثرات الصوتية' : 'كتم الصوت'}
            title={soundMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] px-2.5 text-[#1B2A38] bg-white border border-[#E4DFD3] rounded-lg hover:bg-[#F3EFE4] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#0E7C66]"
          >
            {soundMuted ? (
              <VolumeX className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#0E7C66]" aria-hidden="true" />
            )}
          </button>

          {/* زر إعادة البدء */}
          {hasStarted && (
            <button
              type="button"
              onClick={onRequestReset}
              aria-label="إعادة بدء المغامرة"
              title="إعادة بدء المغامرة"
              className="inline-flex items-center gap-1.5 min-h-[40px] min-w-[40px] px-2.5 sm:px-3 text-sm font-medium text-[#526273] bg-white border border-[#E4DFD3] rounded-lg hover:text-[#DC2626] hover:border-[#FCA5A5] hover:bg-[#FEF2F2] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#DC2626]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span className="hidden lg:inline">إعادة البدء</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
