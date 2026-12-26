/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AdventureMap } from './components/AdventureMap';
import { QuestArena } from './components/QuestArena';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { StageOutcomeScreen } from './components/StageOutcomeScreen';
import { StartScreen } from './components/StartScreen';
import { TopHud } from './components/TopHud';
import { VictoryScreen } from './components/VictoryScreen';
import {
  ADVENTURE_STATIONS,
  DIFFICULTY_CONFIG,
  MAX_HEARTS,
} from './data/gameData';
import type {
  AdventureSaveState,
  AvatarId,
  ChallengeFocus,
  Difficulty,
  MathQuestion,
  ScreenMode,
  StageOutcome,
} from './types/game';
import { generateStationQuestions } from './utils/mathGenerator';
import { soundEngine } from './utils/soundEngine';
import {
  clearAdventureState,
  createInitialAdventureState,
  loadAdventureState,
  saveAdventureState,
} from './utils/storage';

/**
 * التطبيق الرئيسي للعبة "رحلة كنز الأرقام"
 * يدير الانتقال بين الشاشات، حفظ التقدم التلقائي في localStorage، والمؤثرات الصوتية.
 */
export default function App() {
  const [savedState, setSavedState] = useState<AdventureSaveState>(() => {
    const existing = loadAdventureState();
    return existing ?? createInitialAdventureState();
  });

  const [screen, setScreen] = useState<ScreenMode>('START');
  const [hearts, setHearts] = useState<number>(MAX_HEARTS);
  const [activeStationId, setActiveStationId] = useState<number>(
    savedState.currentStationId
  );
  const [arenaQuestions, setArenaQuestions] = useState<MathQuestion[]>([]);
  const [arenaRunKey, setArenaRunKey] = useState<number>(0);
  const [lastStageOutcome, setLastStageOutcome] =
    useState<StageOutcome | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState<boolean>(false);

  // مزامنة حالة كتم الصوت مع محرك Web Audio API
  useEffect(() => {
    soundEngine.setMuted(savedState.soundMuted);
  }, [savedState.soundMuted]);

  // حفظ التقدم تلقائياً في localStorage عند أي تغيير بعد بدء الرحلة
  useEffect(() => {
    if (savedState.hasStarted) {
      saveAdventureState(savedState);
    }
  }, [savedState]);

  const handleUiClick = useCallback(() => {
    soundEngine.playClick();
  }, []);

  /** تشغيل أو كتم الصوت باستجابة فورية */
  const handleToggleSound = useCallback(() => {
    setSavedState((prev) => {
      const nextMuted = !prev.soundMuted;
      soundEngine.setMuted(nextMuted);
      if (!nextMuted) {
        soundEngine.playClick();
      }
      return { ...prev, soundMuted: nextMuted };
    });
  }, []);

  /** بدء مغامرة جديدة بالإعدادات المختارة من شاشة البداية */
  const handleStartNewAdventure = useCallback(
    (config: {
      playerName: string;
      avatarId: AvatarId;
      difficulty: Difficulty;
      focus: ChallengeFocus;
      timerEnabled: boolean;
    }) => {
      soundEngine.playStep();
      const fresh = createInitialAdventureState({
        playerName: config.playerName,
        avatarId: config.avatarId,
        difficulty: config.difficulty,
        focus: config.focus,
        timerEnabled: config.timerEnabled,
        soundMuted: savedState.soundMuted,
        hasStarted: true,
      });
      setSavedState(fresh);
      saveAdventureState(fresh);
      setActiveStationId(1);
      setHearts(MAX_HEARTS);
      setScreen('MAP');
    },
    [savedState.soundMuted]
  );

  /** متابعة الرحلة المحفوظة مسبقاً */
  const handleContinueSaved = useCallback(() => {
    soundEngine.playStep();
    setActiveStationId(savedState.currentStationId);
    setHearts(MAX_HEARTS);
    setScreen('MAP');
  }, [savedState.currentStationId]);

  /** اختيار محطة على الخريطة وتحريك شخصية المغامر إليها */
  const handleSelectStationOnMap = useCallback((stationId: number) => {
    soundEngine.playStep();
    setActiveStationId(stationId);
    setSavedState((prev) => ({
      ...prev,
      currentStationId: stationId,
    }));
  }, []);

  /** إطلاق ساحة التحدي لمحطة محددة */
  const handleLaunchStation = useCallback(
    (stationId: number) => {
      soundEngine.playClick();
      const count = DIFFICULTY_CONFIG[savedState.difficulty].questionsPerStation;
      const questions = generateStationQuestions(
        stationId,
        savedState.difficulty,
        savedState.focus,
        count
      );
      setActiveStationId(stationId);
      setArenaQuestions(questions);
      setHearts(MAX_HEARTS);
      setArenaRunKey((prev) => prev + 1);
      setSavedState((prev) => ({
        ...prev,
        currentStationId: stationId,
      }));
      setScreen('ARENA');
    },
    [savedState.difficulty, savedState.focus]
  );

  /** تسجيل نتيجة كل سؤال وتحديث الجواهر والقلوب وإحصائيات المهارات */
  const handleAnswerEvaluated = useCallback(
    (payload: {
      question: MathQuestion;
      isCorrect: boolean;
      gemsAwarded: number;
      timedOut?: boolean;
    }) => {
      if (payload.isCorrect) {
        soundEngine.playCorrect();
      } else {
        soundEngine.playWrong();
        setHearts((prev) => Math.max(0, prev - 1));
      }

      setSavedState((prev) => {
        const skillKey = payload.question.skill;
        const prevSkill = prev.skillStats[skillKey] ?? {
          attempted: 0,
          correct: 0,
        };
        return {
          ...prev,
          totalGems: prev.totalGems + payload.gemsAwarded,
          totalAnswered: prev.totalAnswered + 1,
          totalCorrect: prev.totalCorrect + (payload.isCorrect ? 1 : 0),
          skillStats: {
            ...prev.skillStats,
            [skillKey]: {
              attempted: prevSkill.attempted + 1,
              correct: prevSkill.correct + (payload.isCorrect ? 1 : 0),
            },
          },
        };
      });
    },
    []
  );

  /** إتمام المحطة بنجاح: حساب النجوم وفتح المحطة التالية */
  const handleStationFinished = useCallback(
    (summary: {
      correctCount: number;
      gemsEarned: number;
      mistakes: number;
    }) => {
      const totalQ = arenaQuestions.length || 5;
      const accuracy = Math.round((summary.correctCount / totalQ) * 100);
      const starsEarned =
        summary.mistakes === 0 ? 3 : summary.mistakes === 1 ? 2 : 1;
      const isFinalStation = activeStationId === ADVENTURE_STATIONS.length;
      const nextStationId = Math.min(
        ADVENTURE_STATIONS.length,
        activeStationId + 1
      );
      const unlockedNext =
        !isFinalStation && nextStationId > savedState.unlockedStationId;

      soundEngine.playStageClear();

      setSavedState((prev) => {
        const prevProg = prev.stationProgress[activeStationId] ?? {
          completed: false,
          stars: 0,
          bestAccuracy: 0,
          attempts: 0,
        };

        const updatedUnlocked = Math.max(
          prev.unlockedStationId,
          isFinalStation ? ADVENTURE_STATIONS.length : nextStationId
        );

        return {
          ...prev,
          unlockedStationId: updatedUnlocked,
          currentStationId: isFinalStation ? activeStationId : nextStationId,
          stationProgress: {
            ...prev.stationProgress,
            [activeStationId]: {
              completed: true,
              stars: Math.max(prevProg.stars, starsEarned),
              bestAccuracy: Math.max(prevProg.bestAccuracy, accuracy),
              attempts: prevProg.attempts + 1,
            },
          },
        };
      });

      setLastStageOutcome({
        stationId: activeStationId,
        starsEarned,
        gemsEarned: summary.gemsEarned,
        correctCount: summary.correctCount,
        totalQuestions: totalQ,
        accuracy,
        unlockedNextStation: unlockedNext,
        isFinalStation,
      });
      setScreen('STAGE_COMPLETE');
    },
    [
      activeStationId,
      arenaQuestions.length,
      savedState.unlockedStationId,
    ]
  );

  /** الانتقال إلى شاشة استعادة الطاقة عند نفاد القلوب */
  const handleOutOfHearts = useCallback(() => {
    setScreen('OUT_OF_HEARTS');
  }, []);

  /** فتح شاشة الكنز النهائية مع النغمة الاحتفالية */
  const handleOpenVictory = useCallback(() => {
    soundEngine.playTreasureFanfare();
    setScreen('VICTORY');
  }, []);

  /** إعادة ضبط المغامرة بالكامل ومسح التخزين المحلي */
  const handleConfirmReset = useCallback(() => {
    soundEngine.playClick();
    clearAdventureState();
    const fresh = createInitialAdventureState({
      soundMuted: savedState.soundMuted,
    });
    setSavedState(fresh);
    setActiveStationId(1);
    setHearts(MAX_HEARTS);
    setLastStageOutcome(null);
    setResetModalOpen(false);
    setScreen('START');
  }, [savedState.soundMuted]);

  const activeStation =
    ADVENTURE_STATIONS.find((s) => s.id === activeStationId) ??
    ADVENTURE_STATIONS[0];

  const completedStationsCount = Object.values(
    savedState.stationProgress
  ).filter((s) => s.completed).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F0] text-[#1B2A38]">
      {/* الشريط العلوي التفاعلي الثابت */}
      <TopHud
        screen={screen}
        totalGems={savedState.totalGems}
        hearts={hearts}
        currentStationId={activeStationId}
        soundMuted={savedState.soundMuted}
        hasStarted={savedState.hasStarted}
        onToggleSound={handleToggleSound}
        onGoToMap={() => {
          soundEngine.playClick();
          setHearts(MAX_HEARTS);
          setScreen('MAP');
        }}
        onRequestReset={() => {
          soundEngine.playClick();
          setResetModalOpen(true);
        }}
        onGoHome={() => {
          soundEngine.playClick();
          setScreen('START');
        }}
      />

      {/* محتوى الشاشة الحالية */}
      <div className="flex-1">
        {screen === 'START' && (
          <StartScreen
            initialName={savedState.playerName}
            initialAvatar={savedState.avatarId}
            initialDifficulty={savedState.difficulty}
            initialFocus={savedState.focus}
            initialTimerEnabled={savedState.timerEnabled}
            hasSavedJourney={savedState.hasStarted}
            savedGems={savedState.totalGems}
            savedCompletedStations={completedStationsCount}
            onStartNew={handleStartNewAdventure}
            onContinueSaved={handleContinueSaved}
            onUiClick={handleUiClick}
          />
        )}

        {screen === 'MAP' && (
          <AdventureMap
            playerName={savedState.playerName}
            avatarId={savedState.avatarId}
            difficulty={savedState.difficulty}
            focus={savedState.focus}
            unlockedStationId={savedState.unlockedStationId}
            currentStationId={savedState.currentStationId}
            stationProgress={savedState.stationProgress}
            onSelectStation={handleSelectStationOnMap}
            onStartStation={handleLaunchStation}
            onOpenVictory={handleOpenVictory}
          />
        )}

        {screen === 'ARENA' && (
          <QuestArena
            key={`${activeStationId}-${arenaRunKey}`}
            station={activeStation}
            questions={arenaQuestions}
            difficulty={savedState.difficulty}
            avatarId={savedState.avatarId}
            playerName={savedState.playerName}
            hearts={hearts}
            timerEnabled={savedState.timerEnabled}
            onAnswerEvaluated={handleAnswerEvaluated}
            onStationFinished={handleStationFinished}
            onOutOfHearts={handleOutOfHearts}
            onUiClick={handleUiClick}
          />
        )}

        {screen === 'STAGE_COMPLETE' && lastStageOutcome && (
          <StageOutcomeScreen
            mode="complete"
            outcome={lastStageOutcome}
            playerName={savedState.playerName}
            avatarId={savedState.avatarId}
            onNext={() => {
              if (lastStageOutcome.isFinalStation) {
                handleOpenVictory();
              } else {
                soundEngine.playStep();
                setActiveStationId(savedState.currentStationId);
                setHearts(MAX_HEARTS);
                setScreen('MAP');
              }
            }}
            onReplay={() => handleLaunchStation(lastStageOutcome.stationId)}
          />
        )}

        {screen === 'OUT_OF_HEARTS' && (
          <StageOutcomeScreen
            mode="retry"
            stationId={activeStationId}
            playerName={savedState.playerName}
            avatarId={savedState.avatarId}
            onReplay={() => handleLaunchStation(activeStationId)}
            onReturnToMap={() => {
              soundEngine.playClick();
              setHearts(MAX_HEARTS);
              setScreen('MAP');
            }}
          />
        )}

        {screen === 'VICTORY' && (
          <VictoryScreen
            playerName={savedState.playerName}
            avatarId={savedState.avatarId}
            totalGems={savedState.totalGems}
            totalAnswered={savedState.totalAnswered}
            totalCorrect={savedState.totalCorrect}
            stationProgress={savedState.stationProgress}
            skillStats={savedState.skillStats}
            onNewAdventure={handleConfirmReset}
            onReplayStationFromMap={() => {
              soundEngine.playClick();
              setHearts(MAX_HEARTS);
              setScreen('MAP');
            }}
          />
        )}
      </div>

      {/* نافذة تأكيد إعادة البدء */}
      <ResetConfirmModal
        open={resetModalOpen}
        onCancel={() => {
          soundEngine.playClick();
          setResetModalOpen(false);
        }}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
