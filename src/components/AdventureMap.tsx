import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  Lock,
  MapPin,
  Star,
  Trophy,
} from 'lucide-react';
import {
  ADVENTURE_STATIONS,
  DIFFICULTY_CONFIG,
  FOCUS_OPTIONS,
  GAME_ASSETS,
} from '../data/gameData';
import type {
  AvatarId,
  ChallengeFocus,
  Difficulty,
  StationProgress,
} from '../types/game';
import { AvatarPortrait } from './AvatarPortrait';

interface AdventureMapProps {
  playerName: string;
  avatarId: AvatarId;
  difficulty: Difficulty;
  focus: ChallengeFocus;
  unlockedStationId: number;
  currentStationId: number;
  stationProgress: Record<number, StationProgress>;
  onSelectStation: (stationId: number) => void;
  onStartStation: (stationId: number) => void;
  onOpenVictory: () => void;
}

/**
 * خريطة المغامرة التفاعلية: تعرض جزيرة كنز الأرقام والمحطات الست وحركة المغامر بينها
 */
export function AdventureMap({
  playerName,
  avatarId,
  difficulty,
  focus,
  unlockedStationId,
  currentStationId,
  stationProgress,
  onSelectStation,
  onStartStation,
  onOpenVictory,
}: AdventureMapProps) {
  const [mapImgFailed, setMapImgFailed] = useState(false);
  const [selectedId, setSelectedId] = useState<number>(currentStationId);

  // مزامنة المحطة المحددة عندما يفتح اللاعب محطة جديدة
  useEffect(() => {
    setSelectedId(currentStationId);
  }, [currentStationId]);

  const selectedStation =
    ADVENTURE_STATIONS.find((s) => s.id === selectedId) ?? ADVENTURE_STATIONS[0];
  const selectedProgress = stationProgress[selectedStation.id];
  const isSelectedUnlocked = selectedStation.id <= unlockedStationId;

  const totalStars = Object.values(stationProgress).reduce(
    (sum, item) => sum + (item.stars || 0),
    0
  );
  const completedCount = Object.values(stationProgress).filter(
    (item) => item.completed
  ).length;
  const allStationsCompleted = completedCount === ADVENTURE_STATIONS.length;

  const focusLabel =
    FOCUS_OPTIONS.find((f) => f.id === focus)?.label ?? 'رحلة شاملة';
  const difficultyLabel = DIFFICULTY_CONFIG[difficulty].label;

  // حساب موقع شخصية المغامر المتحركة على الخريطة
  const avatarStation =
    ADVENTURE_STATIONS.find((s) => s.id === selectedId) ?? ADVENTURE_STATIONS[0];

  // بناء مسار SVG منحنٍ يربط جميع المحطات على الخريطة
  const buildSvgPath = (stations: typeof ADVENTURE_STATIONS): string => {
    if (stations.length === 0) return '';
    let d = `M ${stations[0].mapX} ${stations[0].mapY}`;
    for (let i = 1; i < stations.length; i++) {
      const prev = stations[i - 1];
      const curr = stations[i];
      const cx = (prev.mapX + curr.mapX) / 2;
      const cy = (prev.mapY + curr.mapY) / 2 - (i % 2 === 0 ? 4 : -4);
      d += ` Q ${cx} ${cy} ${curr.mapX} ${curr.mapY}`;
    }
    return d;
  };

  const fullTrailPath = buildSvgPath(ADVENTURE_STATIONS);
  const unlockedStationsList = ADVENTURE_STATIONS.filter(
    (s) => s.id <= unlockedStationId
  );
  const unlockedTrailPath = buildSvgPath(unlockedStationsList);

  const handleNodeClick = (stationId: number) => {
    if (stationId > unlockedStationId) return;
    setSelectedId(stationId);
    onSelectStation(stationId);
  };

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-fade-slide-up">
      {/* ترويسة الخريطة المختصرة */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#526273] mb-1">
            {playerName} · {difficultyLabel} · {focusLabel}
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1B2A38]">
            خريطة جزيرة كنز الأرقام
          </h1>
        </div>

        <div className="flex items-center gap-5 text-sm">
          <div className="flex items-center gap-1.5 text-[#1B2A38] tabular-nums">
            <Star
              className="w-4 h-4 text-[#D97706] fill-[#F59E0B]"
              aria-hidden="true"
            />
            <span className="font-math font-bold">{totalStars}/18</span>
            <span className="text-xs text-[#526273]">نجمة</span>
          </div>
          <span className="text-[#D4CEBF]" aria-hidden="true">
            /
          </span>
          <div className="text-[#1B2A38] tabular-nums">
            <span className="font-math font-bold">{completedCount}/6</span>{' '}
            <span className="text-xs text-[#526273]">محطات مكتملة</span>
          </div>
          {allStationsCompleted && (
            <button
              type="button"
              onClick={onOpenVictory}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 bg-[#D97706] text-white text-xs sm:text-sm font-display font-bold rounded-xl hover:bg-[#B45309] transition-colors whitespace-nowrap"
            >
              <Trophy className="w-4 h-4" aria-hidden="true" />
              <span>غرفة الكنز</span>
            </button>
          )}
        </div>
      </div>

      {/* الخريطة التفاعلية المرسومة لشاشات التابلت وسطح المكتب */}
      <section
        aria-label="خريطة المحطات التفاعلية"
        className="hidden md:block relative w-full aspect-[16/9] rounded-2xl overflow-hidden border border-[#D8D0BE] bg-[#DCEEEB] shadow-sm select-none"
      >
        {!mapImgFailed ? (
          <img
            src={GAME_ASSETS.adventureMap}
            alt="خريطة جزيرة كنز الأرقام"
            referrerPolicy="no-referrer"
            onError={() => setMapImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#D4EFE7] via-[#F2E9D4] to-[#E5D9BD] flex items-center justify-center">
            <Compass className="w-20 h-20 text-[#0E7C66]/20" aria-hidden="true" />
          </div>
        )}

        {/* طبقة خفيفة لزيادة وضوح المسارات والنقاط فوق الرسم */}
        <div className="absolute inset-0 bg-[#1B2A38]/10 pointer-events-none" />

        {/* مسار الرحلة المنقّط المتصل بين المحطات */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {/* المسار الكامل (قيد الفتح) */}
          <path
            d={fullTrailPath}
            fill="none"
            stroke="rgba(255,255,255,0.75)"
            strokeWidth="1.25"
            strokeDasharray="1.8 1.5"
            strokeLinecap="round"
          />
          {/* المسار المفتوح والمكتشف */}
          {unlockedStationsList.length > 1 && (
            <path
              d={unlockedTrailPath}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
          )}
        </svg>

        {/* نقاط المحطات التفاعلية الست */}
        {ADVENTURE_STATIONS.map((station) => {
          const prog = stationProgress[station.id];
          const isUnlocked = station.id <= unlockedStationId;
          const isCompleted = prog?.completed;
          const isSelected = station.id === selectedId;
          const isNextTarget =
            isUnlocked && !isCompleted && station.id === unlockedStationId;

          return (
            <div
              key={station.id}
              style={{ left: `${station.mapX}%`, top: `${station.mapY}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
            >
              <button
                type="button"
                disabled={!isUnlocked}
                onClick={() => handleNodeClick(station.id)}
                onDoubleClick={() => isUnlocked && onStartStation(station.id)}
                aria-label={`${station.title} — ${
                  isCompleted
                    ? `مكتملة بـ ${prog.stars} نجوم`
                    : isUnlocked
                      ? 'مفتوحة الآن'
                      : 'مقفلة'
                }`}
                className={`group relative flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white rounded-2xl transition-transform duration-150 ${
                  isUnlocked
                    ? 'cursor-pointer hover:scale-105'
                    : 'cursor-not-allowed opacity-85'
                }`}
              >
                {/* دائرة المحطة */}
                <div
                  className={`w-12 h-12 lg:w-14 lg:h-14 rounded-full flex items-center justify-center border-[3px] shadow-md transition-all ${
                    isSelected
                      ? 'ring-4 ring-white/90 scale-110'
                      : ''
                  } ${
                    isCompleted
                      ? 'bg-[#0E7C66] border-[#FCFBF7] text-white'
                      : isNextTarget
                        ? 'bg-[#F59E0B] border-white text-[#1B2A38]'
                        : isUnlocked
                          ? 'bg-white border-[#0E7C66] text-[#0E7C66]'
                          : 'bg-[#475569]/90 border-[#CBD5E1] text-[#E2E8F0]'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                  ) : isUnlocked ? (
                    <span className="font-math font-bold text-lg">
                      {station.id}
                    </span>
                  ) : (
                    <Lock className="w-5 h-5" aria-hidden="true" />
                  )}
                </div>

                {/* بطاقة اسم المحطة والنجوم بوضوح عالٍ */}
                <div
                  className={`mt-1.5 px-2.5 py-1 rounded-lg shadow-sm border text-center whitespace-nowrap transition-colors ${
                    isSelected
                      ? 'bg-[#1B2A38] text-white border-[#1B2A38]'
                      : isUnlocked
                        ? 'bg-[#FCFBF7]/95 text-[#1B2A38] border-[#E4DFD3]'
                        : 'bg-[#1B2A38]/80 text-[#CBD5E1] border-white/15'
                  }`}
                >
                  <div className="font-display font-bold text-xs leading-tight">
                    {station.title}
                  </div>
                  <div className="flex items-center justify-center gap-0.5 mt-0.5">
                    {isCompleted ? (
                      Array.from({ length: 3 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`w-3 h-3 ${
                            idx < (prog?.stars ?? 0)
                              ? 'text-[#F59E0B] fill-[#F59E0B]'
                              : 'text-[#94A3B8]/50'
                          }`}
                          aria-hidden="true"
                        />
                      ))
                    ) : (
                      <span className="text-[10px] opacity-90">
                        {isUnlocked ? 'مفتوحة الآن' : 'مقفلة'}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            </div>
          );
        })}

        {/* شخصية المغامر المتحركة على الخريطة فوق المحطة النشطة */}
        <div
          style={{
            left: `${avatarStation.mapX}%`,
            top: `${Math.max(10, avatarStation.mapY - 12)}%`,
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none transition-all duration-500 ease-out"
          aria-hidden="true"
        >
          <div className="relative animate-float-soft">
            <AvatarPortrait
              avatarId={avatarId}
              size="md"
              className="border-[3px] border-white shadow-lg ring-2 ring-[#F59E0B]"
            />
            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rotate-45 border-r border-b border-[#E4DFD3]" />
          </div>
        </div>
      </section>

      {/* مسار عمودي واضح ومريح للمس على شاشات الجوال */}
      <section aria-label="قائمة المحطات" className="md:hidden space-y-3">
        {ADVENTURE_STATIONS.map((station) => {
          const prog = stationProgress[station.id];
          const isUnlocked = station.id <= unlockedStationId;
          const isCompleted = prog?.completed;
          const isSelected = station.id === selectedId;

          return (
            <button
              key={station.id}
              type="button"
              disabled={!isUnlocked}
              onClick={() => handleNodeClick(station.id)}
              className={`w-full flex items-center justify-between gap-3 p-4 rounded-2xl border text-right transition-all ${
                isSelected
                  ? 'bg-[#F0FAF7] border-[#0E7C66] ring-1 ring-[#0E7C66]'
                  : isUnlocked
                    ? 'bg-white border-[#E4DFD3]'
                    : 'bg-[#F1EFEA] border-[#E4DFD3] opacity-70 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 font-math font-bold ${
                    isCompleted
                      ? 'bg-[#0E7C66] text-white'
                      : isUnlocked
                        ? 'bg-[#F59E0B] text-[#1B2A38]'
                        : 'bg-[#94A3B8] text-white'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  ) : isUnlocked ? (
                    station.id
                  ) : (
                    <Lock className="w-4 h-4" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="font-display font-bold text-base text-[#1B2A38] truncate">
                    {station.title}
                  </div>
                  <div className="text-xs text-[#526273] mt-0.5">
                    {isCompleted
                      ? `مكتملة · ${prog.stars} من 3 نجوم`
                      : isUnlocked
                        ? 'مفتوحة الآن — اضغط للمعاينة'
                        : 'تُفتح بعد إتمام المحطة السابقة'}
                  </div>
                </div>
              </div>

              {isSelected && (
                <AvatarPortrait avatarId={avatarId} size="sm" />
              )}
            </button>
          );
        })}
      </section>

      {/* شريط تفاصيل المحطة المختارة وزر الدخول إلى ساحة التحدي */}
      <section className="bg-white border border-[#E4DFD3] rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white shrink-0 font-math font-bold text-xl"
            style={{ backgroundColor: selectedStation.accentHex }}
          >
            {selectedStation.id}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#526273]">
              <span className="inline-flex items-center gap-1 font-medium text-[#0E7C66]">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                المحطة {selectedStation.id} من 6
              </span>
              <span aria-hidden="true">·</span>
              <span>
                المهارة:{' '}
                {focus === 'all' ? selectedStation.defaultSkillLabel : focusLabel}
              </span>
              {selectedProgress?.completed && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#B45309] font-medium tabular-nums">
                    أفضل نتيجة: {selectedProgress.stars} نجوم ({selectedProgress.bestAccuracy}%)
                  </span>
                </>
              )}
            </div>
            <h2 className="font-display font-extrabold text-xl text-[#1B2A38] mt-1">
              {selectedStation.title} — {selectedStation.subtitle}
            </h2>
            <p className="text-sm text-[#475569] mt-1.5 max-w-2xl leading-relaxed">
              {selectedStation.storyBrief}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={!isSelectedUnlocked}
          onClick={() => onStartStation(selectedStation.id)}
          className="w-full md:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 bg-[#0E7C66] text-white font-display font-extrabold text-base rounded-xl hover:bg-[#0A6452] disabled:opacity-50 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C66]"
        >
          <span>
            {selectedProgress?.completed ? 'إعادة تحدي المحطة' : 'ابدأ تحدي المحطة'}
          </span>
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>
      </section>
    </main>
  );
}
