import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Compass,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import researchRaw from '../data/research.json';
import populationRaw from '../data/population.json';
import commentsRaw from '../data/anonymousComments.json';
import {
  AnonymousComment,
  PopulationData,
  ResearchData,
  SEMANTIC_COLORS,
} from '../types/data';
import {
  clampMeter,
  EndingId,
  GAME_ENDINGS,
  GAME_ROUNDS,
  GameChoice,
  getMeterStatusLabel,
  METER_META,
  MeterKey,
  MeterState,
  resolveEnding,
  STARTING_PROFILES,
  StartingProfile,
  TendencyScore,
} from '../config/newsGameData';
import {
  playChoiceCue,
  playEndingCue,
  playNextCue,
  playStartCue,
} from '../utils/gameAudio';
import { useReducedMotion } from '../hooks/useReducedMotion';

const research = researchRaw as ResearchData;
const population = populationRaw as PopulationData;
const comments = commentsRaw as AnonymousComment[];

const STORAGE_KEY = 'newsgame_unlocked_endings_v1';

type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'ROUND_FEEDBACK' | 'ENDING';

interface DecisionLogEntry {
  roundNumber: number;
  ageLabel: string;
  stageTitle: string;
  topicLabel: string;
  choiceLabel: string;
  stanceTag: GameChoice['stanceTag'];
  deltas: Partial<MeterState>;
}

function loadUnlockedEndings(): EndingId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is EndingId => item in GAME_ENDINGS);
  } catch {
    return [];
  }
}

function saveUnlockedEndings(endings: EndingId[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(endings));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function NewsGameSection() {
  const reducedMotion = useReducedMotion();
  const stageTopRef = useRef<HTMLDivElement | null>(null);

  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [selectedProfileId, setSelectedProfileId] = useState<StartingProfile['id']>(
    STARTING_PROFILES[0].id,
  );
  const [roundIndex, setRoundIndex] = useState(0);
  const [meters, setMeters] = useState<MeterState>(STARTING_PROFILES[0].startingMeters);
  const [lastDeltas, setLastDeltas] = useState<Partial<MeterState>>({});
  const [tendency, setTendency] = useState<TendencyScore>({
    unwilling: 0,
    afraid: 0,
    ready: 0,
  });
  const [lastChoice, setLastChoice] = useState<GameChoice | null>(null);
  const [decisionLog, setDecisionLog] = useState<DecisionLogEntry[]>([]);
  const [endingId, setEndingId] = useState<EndingId>('dual_tug');
  const [unlockedEndings, setUnlockedEndings] = useState<EndingId[]>(() => loadUnlockedEndings());
  const [soundEnabled, setSoundEnabled] = useState(true);

  const commentMap = useMemo(() => {
    const map = new Map<string, AnonymousComment>();
    comments.forEach((c) => map.set(c.id, c));
    return map;
  }, []);

  const currentProfile =
    STARTING_PROFILES.find((p) => p.id === selectedProfileId) ?? STARTING_PROFILES[0];
  const currentRound = GAME_ROUNDS[roundIndex] ?? GAME_ROUNDS[0];
  const currentComment = commentMap.get(currentRound.commentId);

  const scrollStageIntoView = () => {
    if (!stageTopRef.current) return;
    const rect = stageTopRef.current.getBoundingClientRect();
    if (rect.top < 64 || rect.top > window.innerHeight * 0.45) {
      stageTopRef.current.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const handleStartGame = (profileOverride?: StartingProfile) => {
    const profile = profileOverride ?? currentProfile;
    setSelectedProfileId(profile.id);
    setMeters({ ...profile.startingMeters });
    setLastDeltas({});
    setTendency({ unwilling: 0, afraid: 0, ready: 0 });
    setRoundIndex(0);
    setLastChoice(null);
    setDecisionLog([]);
    setPhase('PLAYING');
    playStartCue(soundEnabled && !reducedMotion);
    scrollStageIntoView();
  };

  const handleSelectChoice = (choice: GameChoice) => {
    if (phase !== 'PLAYING') return;

    const nextMeters: MeterState = {
      economy: clampMeter(meters.economy + (choice.deltas.economy ?? 0)),
      housing: clampMeter(meters.housing + (choice.deltas.housing ?? 0)),
      wellbeing: clampMeter(meters.wellbeing + (choice.deltas.wellbeing ?? 0)),
      autonomy: clampMeter(meters.autonomy + (choice.deltas.autonomy ?? 0)),
    };

    const nextTendency: TendencyScore = {
      unwilling: tendency.unwilling + (choice.tendencyDelta.unwilling ?? 0),
      afraid: tendency.afraid + (choice.tendencyDelta.afraid ?? 0),
      ready: tendency.ready + (choice.tendencyDelta.ready ?? 0),
    };

    setMeters(nextMeters);
    setLastDeltas(choice.deltas);
    setTendency(nextTendency);
    setLastChoice(choice);
    setDecisionLog((prev) => [
      ...prev,
      {
        roundNumber: currentRound.roundNumber,
        ageLabel: currentRound.ageLabel,
        stageTitle: currentRound.stageTitle,
        topicLabel: currentRound.topicLabel,
        choiceLabel: choice.label,
        stanceTag: choice.stanceTag,
        deltas: choice.deltas,
      },
    ]);
    setPhase('ROUND_FEEDBACK');
    playChoiceCue(soundEnabled && !reducedMotion);
  };

  const handleNextRound = () => {
    if (phase !== 'ROUND_FEEDBACK') return;

    if (roundIndex + 1 >= GAME_ROUNDS.length) {
      const resolved = resolveEnding(tendency, meters);
      setEndingId(resolved);
      setPhase('ENDING');
      playEndingCue(soundEnabled && !reducedMotion);

      setUnlockedEndings((prev) => {
        if (prev.includes(resolved)) return prev;
        const updated = [...prev, resolved];
        saveUnlockedEndings(updated);
        return updated;
      });
      scrollStageIntoView();
      return;
    }

    setRoundIndex((prev) => prev + 1);
    setLastChoice(null);
    setLastDeltas({});
    setPhase('PLAYING');
    playNextCue(soundEnabled && !reducedMotion);
  };

  const handleRestartToMenu = () => {
    setPhase('TITLE_MENU');
    setRoundIndex(0);
    setLastChoice(null);
    setLastDeltas({});
    setDecisionLog([]);
    setTendency({ unwilling: 0, afraid: 0, ready: 0 });
    scrollStageIntoView();
  };

  // Keyboard shortcuts (1/2/3 to pick option, Enter to continue) when section is active
  useEffect(() => {
    if (phase !== 'PLAYING' && phase !== 'ROUND_FEEDBACK') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      // Only trigger shortcuts if the game container is roughly within viewport
      if (stageTopRef.current) {
        const rect = stageTopRef.current.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      }

      if (phase === 'PLAYING') {
        if (event.key === '1') {
          event.preventDefault();
          handleSelectChoice(currentRound.choices[0]);
        } else if (event.key === '2') {
          event.preventDefault();
          handleSelectChoice(currentRound.choices[1]);
        } else if (event.key === '3') {
          event.preventDefault();
          handleSelectChoice(currentRound.choices[2]);
        }
      } else if (phase === 'ROUND_FEEDBACK' && event.key === 'Enter') {
        event.preventDefault();
        handleNextRound();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  // Real research stats for current round
  const roundTopicStats = useMemo(() => {
    if (!currentRound.researchTopicKey) return null;
    const key = currentRound.researchTopicKey;
    const unwillingStat = research.topicComparison.不想生.topics[key];
    const afraidStat = research.topicComparison.不敢生.topics[key];
    if (!unwillingStat || !afraidStat) return null;
    return {
      topicKey: key,
      unwillingPct: unwillingStat.pctTotal,
      unwillingCount: unwillingStat.count,
      unwillingN: research.topicComparison.不想生.n,
      afraidPct: afraidStat.pctTotal,
      afraidCount: afraidStat.count,
      afraidN: research.topicComparison.不敢生.n,
    };
  }, [currentRound]);

  const endingData = GAME_ENDINGS[endingId];
  const progressPct =
    phase === 'ENDING'
      ? 100
      : Math.round(((roundIndex + (phase === 'ROUND_FEEDBACK' ? 1 : 0)) / GAME_ROUNDS.length) * 100);

  return (
    <section
      id="newsgame"
      aria-labelledby="newsgame-heading"
      className="scroll-mt-16 border-b border-[#D8D2C7] bg-[#EAE6DF]/45 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        {/* Section Editorial Header */}
        <div ref={stageTopRef} className="scroll-mt-20">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8D2C7] pb-3 mb-6">
            <p className="font-num text-xs tracking-[0.16em] text-[#5A605C]">
              INTERACTIVE NEWSGAME · 互動新聞小遊戲 · 約 3–5 分鐘
            </p>
            <div className="flex items-center gap-4 text-xs text-[#5A605C]">
              <span className="font-num">
                已探索結局 {unlockedEndings.length} / {Object.keys(GAME_ENDINGS).length}
              </span>
              <span aria-hidden="true" className="text-[#D8D2C7]">
                ·
              </span>
              <button
                type="button"
                onClick={() => setSoundEnabled((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs text-[#202522] hover:text-[#508BA2] transition-colors cursor-pointer whitespace-nowrap shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#508BA2]"
                aria-pressed={soundEnabled}
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-[#8B8F8C]" aria-hidden="true" />
                )}
                <span>{soundEnabled ? '音效開' : '音效關'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-end mb-8 sm:mb-10">
            <div className="lg:col-span-7">
              <h2
                id="newsgame-heading"
                className="font-editorial text-2xl sm:text-3xl lg:text-[2.15rem] font-semibold tracking-tight text-[#202522]"
              >
                十年路口：30 歲的選擇題
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm sm:text-[15px] leading-[1.8] text-[#202522]/80">
                走過 27 到 36 歲的八個人生十字路口。這不是一場計分測驗，沒有標準答案——每一個選擇都會對應本研究的真實統計與社群原聲。
              </p>
            </div>
          </div>
        </div>

        {/* Main Game Broadsheet Frame */}
        <div className="border border-[#D8D2C7] bg-[#F7F5F0]">
          {/* ==================== PHASE 1: TITLE MENU ==================== */}
          {phase === 'TITLE_MENU' && (
            <div className="p-6 sm:p-8 lg:p-10">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-[#D8D2C7]">
                <div>
                  <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C]">
                    STEP 01 · 選擇起點處境
                  </p>
                  <h3 className="mt-1 font-editorial text-lg sm:text-xl font-semibold text-[#202522]">
                    27 歲那年，你站在哪一種生活起點？
                  </h3>
                </div>
                <p className="text-xs text-[#5A605C]">
                  共 8 個抉擇回合 · 支援鍵盤 1 / 2 / 3 操作
                </p>
              </div>

              {/* 3 Starting Life Context Cards */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                {STARTING_PROFILES.map((profile) => {
                  const isSelected = profile.id === selectedProfileId;
                  return (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => setSelectedProfileId(profile.id)}
                      aria-pressed={isSelected}
                      className={`text-left p-5 border transition-colors cursor-pointer flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#508BA2] ${
                        isSelected
                          ? 'border-[#202522] bg-[#EAE6DF]/60'
                          : 'border-[#D8D2C7] bg-[#F7F5F0] hover:bg-[#EAE6DF]/35'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-editorial text-base sm:text-lg font-semibold text-[#202522]">
                            {profile.name}
                          </span>
                          <span className="font-num text-[11px] tracking-wider text-[#5A605C]">
                            {isSelected ? '已選擇' : '點選'}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-[#5A605C]">{profile.tagline}</p>
                        <p className="mt-3 text-[13.5px] leading-[1.75] text-[#202522]/85">
                          {profile.summary}
                        </p>
                      </div>

                      {/* Initial 4 Simulation Meters Preview */}
                      <dl className="mt-5 pt-4 border-t border-[#D8D2C7] grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                        {METER_META.map((m) => {
                          const val = profile.startingMeters[m.key];
                          const status = getMeterStatusLabel(val);
                          return (
                            <div key={m.key}>
                              <div className="flex items-baseline justify-between gap-1">
                                <dt className="text-[11px] text-[#5A605C]">{m.label}</dt>
                                <dd className="font-num text-[11px] font-medium text-[#202522]">
                                  {val}
                                </dd>
                              </div>
                              <div className="mt-1 h-[3px] w-full bg-[#D8D2C7]/70 overflow-hidden">
                                <div
                                  className="h-full"
                                  style={{
                                    width: `${val}%`,
                                    backgroundColor: status.barColor,
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </dl>
                    </button>
                  );
                })}
              </div>

              {/* Start Action Bar */}
              <div className="mt-8 pt-6 border-t border-[#D8D2C7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs leading-relaxed text-[#5A605C] max-w-xl">
                  說明：上方四項數值為「遊戲情境指標」，用以呈現選擇後的資源取捨，並非現實人生評分；每回合附註的百分比與匿名留言皆直接取自本研究 360 則真實樣本。
                </p>
                <button
                  type="button"
                  onClick={() => handleStartGame(currentProfile)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] border border-[#202522] bg-[#202522] text-[#F7F5F0] text-sm font-medium tracking-wide hover:bg-[#F7F5F0] hover:text-[#202522] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#508BA2]"
                >
                  <span>開始體驗十年路口</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* ==================== PHASE 2 & 3: ACTIVE PLAY + FEEDBACK ==================== */}
          {(phase === 'PLAYING' || phase === 'ROUND_FEEDBACK') && (
            <div>
              {/* Top Unobtrusive Editorial HUD: Progress + 4 Simulation Meters */}
              <div className="border-b border-[#D8D2C7] bg-[#EAE6DF]/45 px-5 sm:px-8 py-4 sm:py-5">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pb-3.5 border-b border-[#D8D2C7]">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5A605C]">
                    <span className="font-num font-semibold text-[#202522]">
                      回合 {currentRound.roundNumber} / {GAME_ROUNDS.length}
                    </span>
                    <span aria-hidden="true" className="text-[#A0A0A0]">
                      ·
                    </span>
                    <span>{currentProfile.name}</span>
                    <span aria-hidden="true" className="text-[#A0A0A0]">
                      ·
                    </span>
                    <span className="font-num text-[#202522] font-medium">
                      {currentRound.ageLabel}
                    </span>
                    <span aria-hidden="true" className="hidden sm:inline text-[#A0A0A0]">
                      ·
                    </span>
                    <span className="hidden sm:inline">對應議題：{currentRound.topicLabel}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleRestartToMenu}
                    className="inline-flex items-center gap-1.5 text-xs text-[#5A605C] hover:text-[#202522] transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#508BA2]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>重選起點</span>
                  </button>
                </div>

                {/* Progress hairline */}
                <div
                  className="h-[2px] w-full bg-[#D8D2C7]/80 overflow-hidden mb-4"
                  role="progressbar"
                  aria-label="遊戲進度"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progressPct}
                >
                  <div
                    className="h-full bg-[#202522] transition-[width] duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {/* 4 Meters Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
                  {METER_META.map((meta) => {
                    const value = meters[meta.key];
                    const delta = phase === 'ROUND_FEEDBACK' ? lastDeltas[meta.key] : undefined;
                    const status = getMeterStatusLabel(value);
                    return (
                      <div key={meta.key} className="min-w-0">
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="text-[#202522] font-medium">{meta.label}</span>
                          <div className="flex items-baseline gap-1.5 font-num">
                            {typeof delta === 'number' && delta !== 0 && (
                              <span
                                className={`text-[11px] font-semibold ${
                                  delta > 0 ? 'text-[#508BA2]' : 'text-[#CE8351]'
                                }`}
                              >
                                {delta > 0 ? `+${delta}` : delta}
                              </span>
                            )}
                            <span className="font-semibold text-[#202522]">{value}</span>
                            <span className={`font-sans text-[11px] ${status.colorClass}`}>
                              {status.label}
                            </span>
                          </div>
                        </div>
                        <div className="mt-1.5 h-[4px] w-full bg-[#D8D2C7]/80 overflow-hidden">
                          <div
                            className="h-full transition-[width] duration-300"
                            style={{
                              width: `${value}%`,
                              backgroundColor: status.barColor,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Story Prompt Stage */}
              <div className="p-6 sm:p-8 lg:p-10">
                <div className="max-w-3xl">
                  <p className="font-num text-xs tracking-[0.14em] text-[#5A605C]">
                    {currentRound.ageLabel} · 議題面向：{currentRound.topicLabel}
                  </p>
                  <h3 className="mt-2 font-editorial text-xl sm:text-2xl lg:text-[1.7rem] font-semibold leading-snug text-[#202522]">
                    {currentRound.stageTitle}
                  </h3>
                  <p className="mt-3.5 text-[15px] sm:text-base leading-[1.85] text-[#202522]/85">
                    {currentRound.scenario}
                  </p>
                </div>

                {/* PLAYING: 3 Decision Cards */}
                {phase === 'PLAYING' && (
                  <div className="mt-7 sm:mt-8">
                    <div className="flex items-baseline justify-between gap-2 mb-3">
                      <p className="text-xs font-medium tracking-wider text-[#5A605C]">
                        你會怎麼做？（點擊選項或按鍵盤 1 / 2 / 3）
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                      {currentRound.choices.map((choice, idx) => (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => handleSelectChoice(choice)}
                          className="group w-full text-left p-4 sm:p-5 min-h-[68px] border border-[#D8D2C7] bg-[#F7F5F0] hover:border-[#202522] hover:bg-[#EAE6DF]/55 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#508BA2]"
                        >
                          <div className="flex items-start gap-3.5 sm:gap-4">
                            <span className="font-num text-xs font-semibold text-[#5A605C] group-hover:text-[#202522] border border-[#D8D2C7] group-hover:border-[#202522] px-2 py-0.5 mt-0.5 shrink-0">
                              {idx + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="font-editorial text-[15.5px] sm:text-[16.5px] font-semibold text-[#202522] leading-snug">
                                {choice.label}
                              </p>
                              <p className="mt-1 text-xs sm:text-[13.5px] text-[#5A605C] leading-relaxed">
                                {choice.sublabel}
                              </p>
                            </div>
                            <ArrowRight
                              className="h-4 w-4 text-[#A0A0A0] group-hover:text-[#202522] shrink-0 mt-1 transition-transform group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* ROUND_FEEDBACK: Narrative Outcome + Real Research Data & Verbatim Comment */}
                {phase === 'ROUND_FEEDBACK' && lastChoice && (
                  <div className="mt-7 sm:mt-8 space-y-6">
                    {/* Choice Outcome Box */}
                    <div className="border border-[#202522] bg-[#EAE6DF]/50 p-5 sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#D8D2C7]">
                        <p className="text-xs font-medium text-[#5A605C]">
                          你的選擇 · {lastChoice.stanceTag}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-num text-xs">
                          {(Object.entries(lastChoice.deltas) as [MeterKey, number][])
                            .filter(([, v]) => v !== 0)
                            .map(([k, v]) => {
                              const label = METER_META.find((m) => m.key === k)?.label ?? k;
                              return (
                                <span
                                  key={k}
                                  className={v > 0 ? 'text-[#508BA2] font-medium' : 'text-[#CE8351] font-medium'}
                                >
                                  {label} {v > 0 ? `+${v}` : v}
                                </span>
                              );
                            })}
                        </div>
                      </div>

                      <p className="mt-3.5 font-editorial text-base sm:text-[17px] font-semibold text-[#202522]">
                        「{lastChoice.label}」
                      </p>
                      <p className="mt-2 text-sm sm:text-[15px] leading-[1.85] text-[#202522]/85">
                        {lastChoice.outcomeText}
                      </p>
                    </div>

                    {/* Reality Mirror Card (100% bound to research.json & anonymousComments.json) */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 border border-[#D8D2C7] bg-[#F7F5F0] p-5 sm:p-6">
                      {/* Left: Real Study Stats */}
                      <div className="lg:col-span-6 lg:border-r lg:border-[#D8D2C7] lg:pr-6">
                        <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C]">
                          REALITY MIRROR · 本研究真實數據對照
                        </p>

                        {roundTopicStats ? (
                          <div className="mt-3.5 space-y-3">
                            <p className="text-xs font-medium text-[#202522]">
                              議題「{roundTopicStats.topicKey}」在兩大群體中的提及比例
                            </p>
                            <div className="space-y-2.5">
                              <div>
                                <div className="flex items-baseline justify-between text-xs mb-1">
                                  <span className="text-[#508BA2] font-medium">
                                    不想生（n={roundTopicStats.unwillingN}）
                                  </span>
                                  <span className="font-num font-semibold text-[#202522]">
                                    {roundTopicStats.unwillingPct}%
                                    <span className="ml-1 font-normal text-[#8B8F8C]">
                                      （{roundTopicStats.unwillingCount} 則）
                                    </span>
                                  </span>
                                </div>
                                <div className="h-[6px] w-full bg-[#EAE6DF]">
                                  <div
                                    className="h-full"
                                    style={{
                                      width: `${roundTopicStats.unwillingPct}%`,
                                      backgroundColor: SEMANTIC_COLORS.不想生,
                                    }}
                                  />
                                </div>
                              </div>

                              <div>
                                <div className="flex items-baseline justify-between text-xs mb-1">
                                  <span className="text-[#CE8351] font-medium">
                                    不敢生（n={roundTopicStats.afraidN}）
                                  </span>
                                  <span className="font-num font-semibold text-[#202522]">
                                    {roundTopicStats.afraidPct}%
                                    <span className="ml-1 font-normal text-[#8B8F8C]">
                                      （{roundTopicStats.afraidCount} 則）
                                    </span>
                                  </span>
                                </div>
                                <div className="h-[6px] w-full bg-[#EAE6DF]">
                                  <div
                                    className="h-full"
                                    style={{
                                      width: `${roundTopicStats.afraidPct}%`,
                                      backgroundColor: SEMANTIC_COLORS.不敢生,
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-3.5 grid grid-cols-3 gap-3 border-y border-[#EAE6DF] py-3 text-center">
                            <div>
                              <p className="text-[11px] text-[#508BA2]">不想生</p>
                              <p className="font-num text-lg font-semibold text-[#202522]">
                                {research.topicComparison.不想生.n}
                                <span className="text-[11px] font-normal text-[#8B8F8C] ml-0.5">
                                  則
                                </span>
                              </p>
                            </div>
                            <div>
                              <p className="text-[11px] text-[#CE8351]">不敢生</p>
                              <p className="font-num text-lg font-semibold text-[#202522]">
                                {research.topicComparison.不敢生.n}
                                <span className="text-[11px] font-normal text-[#8B8F8C] ml-0.5">
                                  則
                                </span>
                              </p>
                            </div>
                            <div>
                              <p className="text-[11px] text-[#88799B]">兩者並陳</p>
                              <p className="font-num text-lg font-semibold text-[#202522]">
                                {research.sentiment.兩者並陳.n}
                                <span className="text-[11px] font-normal text-[#8B8F8C] ml-0.5">
                                  則
                                </span>
                              </p>
                            </div>
                          </div>
                        )}

                        <p className="mt-3.5 text-xs sm:text-[13px] leading-[1.75] text-[#5A605C]">
                          {currentRound.dataTakeaway}
                        </p>
                      </div>

                      {/* Right: Verbatim Anonymized Community Voice */}
                      <div className="lg:col-span-6 flex flex-col justify-between">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C]">
                              REAL VOICE · 社群真實匿名留言
                            </p>
                            {currentComment && (
                              <p className="font-num text-[11px] text-[#8B8F8C]">
                                {currentComment.id} · {currentComment.platform} ·{' '}
                                {currentComment.viewpoint}
                              </p>
                            )}
                          </div>

                          {currentComment && (
                            <blockquote className="mt-3 font-editorial text-sm sm:text-[15px] leading-[1.85] text-[#202522]">
                              「{currentComment.text}」
                            </blockquote>
                          )}
                        </div>

                        <p className="mt-4 pt-3 border-t border-[#EAE6DF] text-[11px] text-[#8B8F8C]">
                          節錄自本研究 360 則跨平台去識別化留言樣本，呈現當代討論的其中一種真實聲音。
                        </p>
                      </div>
                    </div>

                    {/* Continue Button */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <p className="text-xs text-[#8B8F8C]">
                        可按 <span className="font-num text-[#202522]">Enter</span> 繼續下一回合
                      </p>
                      <button
                        type="button"
                        onClick={handleNextRound}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] border border-[#202522] bg-[#202522] text-[#F7F5F0] text-sm font-medium tracking-wide hover:bg-[#F7F5F0] hover:text-[#202522] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#508BA2]"
                      >
                        <span>
                          {roundIndex + 1 >= GAME_ROUNDS.length
                            ? '查看我的十年選擇報告'
                            : `進入下一個路口（${GAME_ROUNDS[roundIndex + 1].ageLabel}）`}
                        </span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== PHASE 4: ENDING BROADSHEET REPORT ==================== */}
          {phase === 'ENDING' && (
            <div className="p-6 sm:p-8 lg:p-10">
              {/* Top Report Classification Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D8D2C7]">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5A605C]">
                  <span
                    className="font-num font-semibold tracking-[0.14em]"
                    style={{ color: endingData.accentColor }}
                  >
                    {endingData.code} · 十年選擇報告
                  </span>
                  <span aria-hidden="true" className="text-[#A0A0A0]">
                    ·
                  </span>
                  <span>起點：{currentProfile.name}</span>
                  <span aria-hidden="true" className="text-[#A0A0A0]">
                    ·
                  </span>
                  <span>對應脈絡：{endingData.linkedViewpoint}</span>
                </div>
                <span className="font-num text-xs text-[#5A605C]">
                  已解鎖 {unlockedEndings.length} / {Object.keys(GAME_ENDINGS).length} 種結局路徑
                </span>
              </div>

              {/* Main Ending Headline & Narrative */}
              <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7">
                  <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#202522] leading-snug">
                    {endingData.title}
                  </h3>
                  <p
                    className="mt-2 text-xs sm:text-sm font-medium"
                    style={{ color: endingData.accentColor }}
                  >
                    {endingData.subtitle}
                  </p>
                  <p className="mt-4 text-[15px] leading-[1.9] text-[#202522]/90">
                    {endingData.summary}
                  </p>
                  <p className="mt-3.5 text-sm leading-[1.85] text-[#5A605C]">
                    {endingData.reflection}
                  </p>
                  <div className="mt-5 p-4 border border-[#D8D2C7] bg-[#EAE6DF]/55">
                    <p className="text-xs tracking-[0.12em] text-[#5A605C] mb-1.5">
                      回到專題核心提問
                    </p>
                    <p className="font-editorial text-sm sm:text-[15px] leading-[1.8] text-[#202522]">
                      {endingData.reportBridge}
                    </p>
                  </div>
                </div>

                {/* Right Column: Final 4 Meters + Real Taiwan Benchmark */}
                <div className="lg:col-span-5 space-y-6 lg:border-l lg:border-[#D8D2C7] lg:pl-8">
                  <div>
                    <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C] mb-3">
                      36 歲時的情境指標概況（非優劣評分）
                    </p>
                    <div className="space-y-3">
                      {METER_META.map((meta) => {
                        const val = meters[meta.key];
                        const status = getMeterStatusLabel(val);
                        return (
                          <div key={meta.key}>
                            <div className="flex items-baseline justify-between text-xs mb-1">
                              <span className="text-[#202522] font-medium">{meta.label}</span>
                              <span className="font-num text-[#202522]">
                                <strong className="font-semibold">{val}</strong>
                                <span className={`font-sans ml-1.5 text-[11px] ${status.colorClass}`}>
                                  {status.label}
                                </span>
                              </span>
                            </div>
                            <div className="h-[5px] w-full bg-[#EAE6DF]">
                              <div
                                className="h-full"
                                style={{
                                  width: `${val}%`,
                                  backgroundColor: status.barColor,
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Real Dataset Context */}
                  <div className="pt-5 border-t border-[#D8D2C7]">
                    <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C] mb-2.5">
                      你的選擇與真實研究樣本對照
                    </p>
                    <dl className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 border border-[#D8D2C7] bg-[#EAE6DF]/35">
                        <dt className="text-[11px] text-[#5A605C]">2015–2025 出生數</dt>
                        <dd className="mt-1 font-num text-sm font-semibold text-[#CE8351]">
                          {population.decline2015To2025Pct}%
                        </dd>
                      </div>
                      <div className="p-3 border border-[#D8D2C7] bg-[#EAE6DF]/35">
                        <dt className="text-[11px] text-[#5A605C]">有效研究樣本</dt>
                        <dd className="mt-1 font-num text-sm font-semibold text-[#202522]">
                          {research.sampleSummary.valid} / {research.sampleSummary.totalRaw} 則
                        </dd>
                      </div>
                      <div className="p-3 border border-[#D8D2C7] bg-[#EAE6DF]/35">
                        <dt className="text-[11px] text-[#508BA2]">不想生樣本</dt>
                        <dd className="mt-1 font-num text-sm font-semibold text-[#202522]">
                          {research.topicComparison.不想生.n} 則
                        </dd>
                      </div>
                      <div className="p-3 border border-[#D8D2C7] bg-[#EAE6DF]/35">
                        <dt className="text-[11px] text-[#CE8351]">不敢生 / 並陳</dt>
                        <dd className="mt-1 font-num text-sm font-semibold text-[#202522]">
                          {research.topicComparison.不敢生.n} / {research.sentiment.兩者並陳.n} 則
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>

              {/* 8-Round Decision Timeline Log */}
              <div className="mt-8 pt-6 border-t border-[#D8D2C7]">
                <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C] mb-3.5">
                  DECISION LOG · 你的十年抉擇軌跡（8 個路口）
                </p>
                <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
                  {decisionLog.map((entry) => (
                    <li
                      key={entry.roundNumber}
                      className="flex items-start gap-3 py-2 border-b border-[#EAE6DF]"
                    >
                      <span className="font-num font-semibold text-[#5A605C] shrink-0 w-10">
                        {entry.ageLabel}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[#202522] font-medium leading-snug">
                          {entry.choiceLabel}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#8B8F8C]">
                          {entry.stageTitle} · {entry.stanceTag}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Unlocked Endings Collection & Actions */}
              <div className="mt-8 pt-6 border-t border-[#D8D2C7] flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#5A605C]">
                  <span className="inline-flex items-center gap-1.5 text-[#202522] font-medium">
                    <Compass className="h-3.5 w-3.5 text-[#508BA2]" aria-hidden="true" />
                    <span>四種可能路徑：</span>
                  </span>
                  {(Object.values(GAME_ENDINGS)).map((item) => {
                    const unlocked = unlockedEndings.includes(item.id);
                    const isCurrent = item.id === endingId;
                    return (
                      <span
                        key={item.id}
                        className={
                          isCurrent
                            ? 'text-[#202522] font-semibold underline underline-offset-4'
                            : unlocked
                              ? 'text-[#5A605C]'
                              : 'text-[#A0A0A0]'
                        }
                      >
                        {unlocked ? item.title : '尚未探索路徑'}
                      </span>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={handleRestartToMenu}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] border border-[#202522] bg-[#202522] text-[#F7F5F0] text-sm font-medium hover:bg-[#F7F5F0] hover:text-[#202522] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#508BA2]"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>換個處境再玩一次</span>
                  </button>
                  <a
                    href="#chapter-08"
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById('chapter-08')?.scrollIntoView({
                        behavior: reducedMotion ? 'auto' : 'smooth',
                        block: 'start',
                      });
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] border border-[#D8D2C7] bg-[#F7F5F0] text-[#202522] text-sm hover:bg-[#EAE6DF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#508BA2]"
                  >
                    <span>續讀第八章結論</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
