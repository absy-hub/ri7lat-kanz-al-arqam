import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Gem,
  Map as MapIcon,
  RotateCcw,
  Star,
  Trophy,
} from 'lucide-react';
import {
  ADVENTURE_STATIONS,
  GAME_ASSETS,
  SKILL_META,
} from '../data/gameData';
import type {
  AvatarId,
  MathSkill,
  SkillPerformance,
  StationProgress,
} from '../types/game';
import { AvatarPortrait } from './AvatarPortrait';
import { ConfettiBurst } from './ConfettiBurst';

interface VictoryScreenProps {
  playerName: string;
  avatarId: AvatarId;
  totalGems: number;
  totalAnswered: number;
  totalCorrect: number;
  stationProgress: Record<number, StationProgress>;
  skillStats: Record<MathSkill, SkillPerformance>;
  onNewAdventure: () => void;
  onReplayStationFromMap: () => void;
}

/**
 * شاشة الاحتفال النهائية بفتح صندوق الكنز الذهبي وملخص مهارات المغامرة
 */
export function VictoryScreen({
  playerName,
  avatarId,
  totalGems,
  totalAnswered,
  totalCorrect,
  stationProgress,
  skillStats,
  onNewAdventure,
  onReplayStationFromMap,
}: VictoryScreenProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const totalStars = Object.values(stationProgress).reduce(
    (sum, s) => sum + (s.stars || 0),
    0
  );
  const overallAccuracy =
    totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 100;

  // تحليل المهارات المتقنة وأكثر مهارة تحتاج إلى مراجعة بناءً على أداء اللاعب الفعلي
  const { skillRows, masteredSkills, reviewSkill } = useMemo(() => {
    const rows = (Object.keys(skillStats) as MathSkill[])
      .map((skill) => {
        const stat = skillStats[skill];
        const acc =
          stat.attempted > 0
            ? Math.round((stat.correct / stat.attempted) * 100)
            : null;
        return {
          skill,
          label: SKILL_META[skill].label,
          tip: SKILL_META[skill].studyTip,
          attempted: stat.attempted,
          correct: stat.correct,
          accuracy: acc,
        };
      })
      .filter((r) => r.attempted > 0);

    const mastered = rows.filter((r) => (r.accuracy ?? 0) >= 80);

    // أكثر مهارة تحتاج مراجعة: أقل دقة تحت 90%، أو الأقل دقة عموماً إن كانت كلها عالية
    const sortedAsc = [...rows].sort(
      (a, b) => (a.accuracy ?? 100) - (b.accuracy ?? 100)
    );
    const weakest =
      sortedAsc.find((r) => (r.accuracy ?? 100) < 95) ?? sortedAsc[0] ?? null;

    return {
      skillRows: rows,
      masteredSkills: mastered,
      reviewSkill: weakest,
    };
  }, [skillStats]);

  return (
    <main className="max-w-[1040px] mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6 animate-fade-slide-up">
      <ConfettiBurst active={true} count={36} />

      {/* المشهد الاحتفالي لصندوق الكنز المفتوح */}
      <section className="bg-white border border-[#E4DFD3] rounded-2xl overflow-hidden">
        <div className="relative h-56 sm:h-72 bg-[#78350F] overflow-hidden">
          {!imgFailed ? (
            <img
              src={GAME_ASSETS.treasureVictory}
              alt="صندوق كنز الأرقام الذهبي مفتوحاً ومليئاً بالجواهر داخل القلعة"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#B45309] via-[#D97706] to-[#F59E0B] flex items-center justify-center text-white">
              <Trophy className="w-20 h-20" aria-hidden="true" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A38]/90 via-[#1B2A38]/35 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
            <div className="flex items-center gap-4">
              <AvatarPortrait
                avatarId={avatarId}
                size="lg"
                className="border-2 border-[#FDE68A] shadow-lg"
              />
              <div>
                <p className="text-xs font-bold text-[#FDE68A] mb-1">
                  مبروك إتمام رحلة كنز الأرقام!
                </p>
                <h1 className="font-display font-extrabold text-2xl sm:text-4xl leading-tight">
                  لقد فتحت الكنز الذهبي يا {playerName}
                </h1>
              </div>
            </div>
          </div>
        </div>

        {/* مؤشرات الإنجاز الكلي في سطر واحد نظيف */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[#ECE7DC] bg-[#FCFBF7]">
          <div className="p-5 sm:p-6 text-center">
            <div className="inline-flex items-center justify-center gap-1.5 font-math font-bold text-3xl text-[#D97706] tabular-nums">
              <Gem className="w-6 h-6" aria-hidden="true" />
              {totalGems}
            </div>
            <div className="text-xs sm:text-sm text-[#526273] mt-1">
              إجمالي الجواهر المجمّعة
            </div>
          </div>

          <div className="p-5 sm:p-6 text-center">
            <div className="inline-flex items-center justify-center gap-1.5 font-math font-bold text-3xl text-[#0E7C66] tabular-nums">
              <Award className="w-6 h-6" aria-hidden="true" />
              {overallAccuracy}%
            </div>
            <div className="text-xs sm:text-sm text-[#526273] mt-1">
              نسبة الدقة ({totalCorrect} من {totalAnswered} إجابة)
            </div>
          </div>

          <div className="p-5 sm:p-6 text-center">
            <div className="inline-flex items-center justify-center gap-1.5 font-math font-bold text-3xl text-[#1B2A38] tabular-nums">
              <Star
                className="w-6 h-6 text-[#F59E0B] fill-[#F59E0B]"
                aria-hidden="true"
              />
              {totalStars} / {ADVENTURE_STATIONS.length * 3}
            </div>
            <div className="text-xs sm:text-sm text-[#526273] mt-1">
              النجوم المكتسبة في الرحلة
            </div>
          </div>
        </div>
      </section>

      {/* تقرير المهارات الرياضية: المتقنة والمقترحة للمراجعة */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* جدول المهارات ونسب الإتقان */}
        <section className="lg:col-span-7 bg-white border border-[#E4DFD3] rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="font-display font-bold text-xl text-[#1B2A38]">
              تقرير المهارات المتقنة
            </h2>
            <p className="text-sm text-[#526273] mt-0.5">
              نظرة واضحة على أدائك في كل مهارة رياضية واجهتها خلال المغامرة.
            </p>
          </div>

          {skillRows.length > 0 ? (
            <div className="space-y-4">
              {skillRows.map((row) => {
                const pct = row.accuracy ?? 0;
                const isStrong = pct >= 80;
                return (
                  <div key={row.skill} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-display font-bold text-[#1B2A38] inline-flex items-center gap-1.5">
                        {isStrong && (
                          <CheckCircle2
                            className="w-4 h-4 text-[#0E7C66]"
                            aria-hidden="true"
                          />
                        )}
                        {row.label}
                      </span>
                      <span className="font-math text-xs font-bold text-[#526273] tabular-nums">
                        {pct}% ({row.correct}/{row.attempted})
                      </span>
                    </div>
                    <div className="h-2.5 bg-[#ECE7DC] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isStrong ? 'bg-[#0E7C66]' : 'bg-[#D97706]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-[#526273]">
              أكملت جميع محطات المغامرة بنجاح!
            </p>
          )}
        </section>

        {/* بطاقة أبرز مهارة متقنة + المهارة المقترحة للمراجعة */}
        <section className="lg:col-span-5 bg-white border border-[#E4DFD3] rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#0E7C66] mb-1.5">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>نقاط القوة</span>
              </div>
              <p className="text-sm text-[#334155] leading-relaxed">
                {masteredSkills.length > 0
                  ? `أظهرت إتقاناً ممتازاً في: ${masteredSkills
                      .map((m) => m.label)
                      .join('، ')}.`
                  : 'أظهرت مثابرة رائعة وإصراراً على إكمال جميع محطات الرحلة!'}
              </p>
            </div>

            <div className="pt-4 border-t border-[#ECE7DC]">
              <div className="flex items-center gap-2 text-sm font-bold text-[#B45309] mb-1.5">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>مهارة تستحق مراجعة سريعة</span>
              </div>
              {reviewSkill ? (
                <div className="space-y-2">
                  <p className="font-display font-bold text-base text-[#1B2A38]">
                    {reviewSkill.label}{' '}
                    <span className="font-math text-xs text-[#526273] tabular-nums">
                      ({reviewSkill.accuracy}%)
                    </span>
                  </p>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {reviewSkill.tip}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-[#475569]">
                  أداء متكامل! جرّب الانتقال إلى مستوى صعوبة أعلى لتحدٍ جديد.
                </p>
              )}
            </div>
          </div>

          {/* أزرار ما بعد الفوز */}
          <div className="pt-4 border-t border-[#ECE7DC] flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onNewAdventure}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 bg-[#0E7C66] text-white font-display font-extrabold text-base rounded-xl hover:bg-[#0A6452] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>مغامرة جديدة</span>
            </button>
            <button
              type="button"
              onClick={onReplayStationFromMap}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 bg-[#FCFBF7] text-[#1B2A38] border border-[#E4DFD3] font-display font-bold text-sm rounded-xl hover:bg-[#F3EFE4] transition-colors whitespace-nowrap"
            >
              <MapIcon className="w-4 h-4 text-[#0E7C66]" aria-hidden="true" />
              <span>إعادة محطة محددة من الخريطة</span>
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
