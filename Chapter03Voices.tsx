import { useMemo, useState } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import researchRaw from '../data/research.json';
import wordcloudRaw from '../data/wordcloud.json';
import commentsRaw from '../data/anonymousComments.json';
import {
  AnonymousComment,
  PlatformFilter,
  ResearchData,
  SEMANTIC_COLORS,
  ViewpointFilter,
  WordCloudData,
  WordCloudWord,
  WordMetric,
} from '../types/data';
import { WordCloudCanvas } from './WordCloudCanvas';
import { CommentDrawer } from './CommentDrawer';
import { ResearchNote } from './ResearchNote';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { filterAndRankWords, isResearchCoreKeyword } from '../utils/wordCloudFilter';

const research = researchRaw as ResearchData;
const wordcloud = wordcloudRaw as WordCloudData;
const comments = commentsRaw as AnonymousComment[];

const PLATFORMS: PlatformFilter[] = ['全部', 'YouTube', 'Threads', 'Dcard'];
const VIEWPOINTS: ViewpointFilter[] = ['全部', '不想生', '不敢生', '兩者並陳'];

const VIEWPOINT_ACCENT: Record<ViewpointFilter, string> = {
  全部: '#202522',
  不想生: SEMANTIC_COLORS.不想生,
  不敢生: SEMANTIC_COLORS.不敢生,
  兩者並陳: SEMANTIC_COLORS.兩者並陳,
};

type DisplayMode = 'cloud' | 'ranking';

function getInitialDisplayMode(): DisplayMode {
  if (typeof window !== 'undefined' && window.innerWidth < 768) {
    return 'ranking';
  }
  return 'cloud';
}

export function Chapter03Voices() {
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('全部');
  const [viewpointFilter, setViewpointFilter] = useState<ViewpointFilter>('全部');
  const [metric, setMetric] = useState<WordMetric>('value');
  const [displayMode, setDisplayMode] = useState<DisplayMode>(getInitialDisplayMode);
  const [selectedWord, setSelectedWord] = useState<WordCloudWord | null>(null);
  const reducedMotion = useReducedMotion();

  const commentMap = useMemo(() => {
    const map = new Map<string, AnonymousComment>();
    comments.forEach((c) => map.set(c.id, c));
    return map;
  }, []);

  const sliceKey = `${platformFilter}__${viewpointFilter}`;
  const currentSlice = wordcloud[sliceKey] ?? { sampleCount: 0, words: [] };

  const filteredCloudWords = useMemo(() => {
    return filterAndRankWords(currentSlice.words, metric, 52);
  }, [currentSlice.words, metric]);

  const top20Words = useMemo(() => {
    return filteredCloudWords.slice(0, 20);
  }, [filteredCloudWords]);

  const maxTopMetric = top20Words[0]?.[metric] ?? 1;

  const selectedComments = useMemo(() => {
    if (!selectedWord) return [];
    return selectedWord.commentIds
      .map((id) => commentMap.get(id))
      .filter((item): item is AnonymousComment => item !== undefined);
  }, [selectedWord, commentMap]);

  const handlePlatformChange = (platform: PlatformFilter) => {
    setPlatformFilter(platform);
    setSelectedWord(null);
  };

  const handleViewpointChange = (viewpoint: ViewpointFilter) => {
    setViewpointFilter(viewpoint);
    setSelectedWord(null);
  };

  const jumpToWordCloudWithPlatform = (platform: 'YouTube' | 'Threads' | 'Dcard') => {
    setPlatformFilter(platform);
    setViewpointFilter('全部');
    setSelectedWord(null);
    const el = document.getElementById('wordcloud-explorer');
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const invalidPct = (100 - research.sampleSummary.validPct).toFixed(1);
  const activeAccent = VIEWPOINT_ACCENT[viewpointFilter];

  return (
    <section
      id="chapter-03"
      className="scroll-mt-16 py-16 sm:py-24 border-b border-[#D8D2C7]"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        {/* Chapter Header */}
        <div className="max-w-3xl">
          <p className="font-num text-xs tracking-[0.16em] text-[#5A605C]">
            CHAPTER 03 · 社群文本採樣與關鍵字探索
          </p>
          <h2 className="mt-3 font-editorial text-balance text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.25] text-[#202522]">
            網路上的 {research.sampleSummary.totalRaw} 則聲音
          </h2>
          <p className="mt-4 text-[15px] sm:text-base leading-[1.8] text-[#202522]/80 max-w-[60ch]">
            當宏觀出生數字持續走低，人們在日常討論裡真正談論的是什麼？本研究自 YouTube、Threads、Dcard 各擷取{' '}
            <span className="font-num">120</span> 則留言，經清洗後保留{' '}
            <span className="font-num font-semibold text-[#202522]">
              {research.sampleSummary.valid}
            </span>{' '}
            則有效樣本進行文本編碼與詞頻分析。
          </p>
        </div>

        {/* Part 1: Data Cleaning Flow */}
        <div className="mt-12 border border-[#D8D2C7] bg-[#EAE6DF]/55 p-5 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-5 border-b border-[#D8D2C7]">
            <div>
              <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C]">
                DATA CLEANING PIPELINE
              </p>
              <h3 className="mt-1 font-editorial text-xl font-semibold text-[#202522]">
                樣本篩選與資料清洗流程
              </h3>
            </div>
            <span className="font-num text-xs text-[#5A605C]">
              整體有效率 {research.sampleSummary.validPct}%
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-11 gap-4 items-stretch">
            {/* Step 1: Raw */}
            <div className="lg:col-span-3 border border-[#D8D2C7] bg-[#F7F5F0] p-5 flex flex-col justify-between">
              <div className="text-xs text-[#5A605C]">步驟 01 · 跨平台擷取</div>
              <div className="mt-3 font-num text-3xl sm:text-4xl font-semibold text-[#202522]">
                {research.sampleSummary.totalRaw}
                <span className="ml-1.5 text-sm font-normal text-[#5A605C]">則原始留言</span>
              </div>
              <div className="mt-3 text-xs leading-relaxed text-[#5A605C]">
                YouTube、Threads、Dcard 各取 <span className="font-num">120</span> 則（依時間新到舊排序）
              </div>
            </div>

            {/* Arrow */}
            <div
              aria-hidden="true"
              className="hidden lg:flex lg:col-span-1 items-center justify-center text-[#8B8F8C]"
            >
              <ArrowRight className="h-5 w-5" />
            </div>

            {/* Step 2: Split */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Valid */}
              <div className="border border-[#508BA2]/45 bg-[#F7F5F0] p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#508BA2] font-medium">步驟 02A · 有效樣本</span>
                  <span className="font-num font-semibold text-[#508BA2]">
                    {research.sampleSummary.validPct}%
                  </span>
                </div>
                <div className="mt-3 font-num text-3xl sm:text-4xl font-semibold text-[#202522]">
                  {research.sampleSummary.valid}
                  <span className="ml-1.5 text-sm font-normal text-[#5A605C]">則納入分析</span>
                </div>
                <div className="mt-4 h-1.5 w-full bg-[#EAE6DF]">
                  <div
                    className="h-full bg-[#508BA2]"
                    style={{ width: `${research.sampleSummary.validPct}%` }}
                  />
                </div>
                <p className="mt-2.5 text-xs text-[#5A605C]">
                  納入文字雲、觀點、討論面向與情緒編碼
                </p>
              </div>

              {/* Invalid */}
              <div className="border border-[#D8D2C7] bg-[#F7F5F0]/75 p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8B8F8C] font-medium">步驟 02B · 無效樣本</span>
                  <span className="font-num text-[#8B8F8C]">{invalidPct}%</span>
                </div>
                <div className="mt-3 font-num text-3xl sm:text-4xl font-semibold text-[#5A605C]">
                  {research.sampleSummary.invalid}
                  <span className="ml-1.5 text-sm font-normal text-[#8B8F8C]">則排除</span>
                </div>
                <div className="mt-4 h-1.5 w-full bg-[#EAE6DF]">
                  <div
                    className="h-full bg-[#A0A0A0]"
                    style={{ width: `${invalidPct}%` }}
                  />
                </div>
                <p className="mt-2.5 text-xs text-[#5A605C]">
                  離題、重複或過短無法判讀語意者
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Part 2: Three Platform Sample Cards */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {research.sources.map((src) => {
            const stats = research.platforms[src.平台];
            const validRatio = ((stats.valid / stats.total) * 100).toFixed(1);
            const cleanTitle = src.貼文標題或主題.replace(/\n+/g, ' ');

            return (
              <article
                key={src.貼文ID}
                className="flex flex-col justify-between border border-[#D8D2C7] bg-[#F7F5F0] p-6"
              >
                <div>
                  {/* Unboxed metadata header */}
                  <div className="flex items-center justify-between gap-2 text-xs text-[#5A605C]">
                    <span className="font-num font-semibold tracking-wide text-[#202522]">
                      {src.平台}
                    </span>
                    <span className="font-num text-[#8B8F8C]">
                      {src.貼文ID} · 擷取 {src.擷取日期}
                    </span>
                  </div>

                  {/* Topic title */}
                  <h4 className="mt-3 font-editorial text-base font-semibold leading-snug text-[#202522] line-clamp-3">
                    {cleanTitle}
                  </h4>

                  {/* Key metrics */}
                  <dl className="mt-5 grid grid-cols-3 gap-2 border-y border-[#EAE6DF] py-3.5 text-xs">
                    <div>
                      <dt className="text-[11px] text-[#8B8F8C]">原始可見</dt>
                      <dd className="mt-1 font-num text-sm font-semibold text-[#202522]">
                        {src.原始可見留言數.toLocaleString('en-US')}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-[#8B8F8C]">有效樣本</dt>
                      <dd className="mt-1 font-num text-sm font-semibold text-[#508BA2]">
                        {stats.valid} / {stats.total}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-[#8B8F8C]">有效比率</dt>
                      <dd className="mt-1 font-num text-sm font-semibold text-[#202522]">
                        {validRatio}%
                      </dd>
                    </div>
                  </dl>

                  {/* Valid / Invalid bar */}
                  <div className="mt-3">
                    <div className="h-1.5 w-full bg-[#EAE6DF] flex overflow-hidden">
                      <div
                        className="h-full bg-[#202522]"
                        style={{ width: `${validRatio}%` }}
                      />
                      <div
                        className="h-full bg-[#C8C1B4]"
                        style={{ width: `${(100 - Number(validRatio)).toFixed(1)}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#8B8F8C] font-num">
                      <span>有效 {stats.valid} 則 · 無效 {stats.invalid} 則</span>
                      <span>發布 {src.貼文發布日期}</span>
                    </div>
                  </div>
                </div>

                {/* Card actions */}
                <div className="mt-5 pt-4 border-t border-[#EAE6DF] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => jumpToWordCloudWithPlatform(src.平台)}
                    className="text-xs font-medium text-[#508BA2] hover:text-[#202522] transition-colors py-2 min-h-[42px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#508BA2]"
                  >
                    篩選 {src.平台} 關鍵詞 →
                  </button>
                  <a
                    href={src.貼文網址}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-[11px] text-[#8B8F8C] hover:text-[#202522] transition-colors py-2 min-h-[42px]"
                  >
                    <span>原始貼文</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Part 3: Interactive Word Cloud & Top 20 Ranking Explorer */}
        <div
          id="wordcloud-explorer"
          className="scroll-mt-20 mt-14 border border-[#D8D2C7] bg-[#EAE6DF]/55 p-5 sm:p-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#D8D2C7]">
            <div>
              <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C]">
                FIGURE 02 · INTERACTIVE WORD CLOUD &amp; TOP 20 RANKING
              </p>
              <h3 className="mt-1.5 font-editorial text-xl sm:text-2xl font-semibold text-[#202522]">
                跨平台與觀點互動文字雲
              </h3>
              <p className="mt-1 text-xs text-[#5A605C]">
                已過濾口語贅詞；點擊任一關鍵字可開啟匿名代表留言。
              </p>
            </div>
            <div className="font-num text-sm text-[#202522] border border-[#D8D2C7] bg-[#F7F5F0] px-3.5 py-2 shrink-0 self-start lg:self-auto">
              目前篩選樣本：<span className="font-semibold">n = {currentSlice.sampleCount}</span> 則
            </div>
          </div>

          {/* Filter Toolbar */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
            {/* Platform Filter */}
            <div className="lg:col-span-4 min-w-0">
              <div className="text-[11px] tracking-[0.12em] text-[#5A605C] mb-2">
                平台篩選
              </div>
              <div
                role="group"
                aria-label="平台篩選"
                className="grid grid-cols-2 sm:grid-cols-4 gap-1 bg-[#F7F5F0] border border-[#D8D2C7] p-1"
              >
                {PLATFORMS.map((platform) => {
                  const active = platformFilter === platform;
                  return (
                    <button
                      key={platform}
                      type="button"
                      onClick={() => handlePlatformChange(platform)}
                      aria-pressed={active}
                      className={`px-2 py-2 min-h-[40px] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#202522] text-[#F7F5F0]'
                          : 'text-[#5A605C] hover:text-[#202522] hover:bg-[#EAE6DF]/70'
                      }`}
                    >
                      {platform}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Viewpoint Filter */}
            <div className="lg:col-span-5 min-w-0">
              <div className="text-[11px] tracking-[0.12em] text-[#5A605C] mb-2">
                觀點篩選
              </div>
              <div
                role="group"
                aria-label="觀點篩選"
                className="grid grid-cols-2 sm:grid-cols-4 gap-1 bg-[#F7F5F0] border border-[#D8D2C7] p-1"
              >
                {VIEWPOINTS.map((vp) => {
                  const active = viewpointFilter === vp;
                  const vpColor = VIEWPOINT_ACCENT[vp];
                  return (
                    <button
                      key={vp}
                      type="button"
                      onClick={() => handleViewpointChange(vp)}
                      aria-pressed={active}
                      style={
                        active
                          ? { backgroundColor: vpColor, color: '#F7F5F0' }
                          : undefined
                      }
                      className={`px-2 py-2 min-h-[40px] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? ''
                          : 'text-[#5A605C] hover:text-[#202522] hover:bg-[#EAE6DF]/70'
                      }`}
                    >
                      {vp}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Metric Toggle */}
            <div className="md:col-span-2 lg:col-span-3 min-w-0">
              <div className="text-[11px] tracking-[0.12em] text-[#5A605C] mb-2">
                權重指標
              </div>
              <div
                role="group"
                aria-label="詞頻指標切換"
                className="grid grid-cols-2 gap-1 bg-[#F7F5F0] border border-[#D8D2C7] p-1"
              >
                <button
                  type="button"
                  onClick={() => setMetric('value')}
                  aria-pressed={metric === 'value'}
                  className={`px-2.5 py-2 min-h-[40px] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    metric === 'value'
                      ? 'bg-[#202522] text-[#F7F5F0]'
                      : 'text-[#5A605C] hover:text-[#202522] hover:bg-[#EAE6DF]/70'
                  }`}
                >
                  出現次數
                </button>
                <button
                  type="button"
                  onClick={() => setMetric('docCount')}
                  aria-pressed={metric === 'docCount'}
                  className={`px-2.5 py-2 min-h-[40px] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    metric === 'docCount'
                      ? 'bg-[#202522] text-[#F7F5F0]'
                      : 'text-[#5A605C] hover:text-[#202522] hover:bg-[#EAE6DF]/70'
                  }`}
                >
                  提及留言數
                </button>
              </div>
            </div>
          </div>

          {/* Display Mode Switcher: Word Cloud vs Top 20 Ranking */}
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-y border-[#D8D2C7] py-3">
            <div
              role="group"
              aria-label="顯示模式切換"
              className="grid grid-cols-2 sm:inline-flex gap-1 bg-[#F7F5F0] border border-[#D8D2C7] p-1"
            >
              <button
                type="button"
                onClick={() => setDisplayMode('cloud')}
                aria-pressed={displayMode === 'cloud'}
                className={`px-4 py-2 min-h-[40px] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  displayMode === 'cloud'
                    ? 'bg-[#202522] text-[#F7F5F0]'
                    : 'text-[#5A605C] hover:text-[#202522] hover:bg-[#EAE6DF]/70'
                }`}
              >
                文字雲
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode('ranking')}
                aria-pressed={displayMode === 'ranking'}
                className={`px-4 py-2 min-h-[40px] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  displayMode === 'ranking'
                    ? 'bg-[#202522] text-[#F7F5F0]'
                    : 'text-[#5A605C] hover:text-[#202522] hover:bg-[#EAE6DF]/70'
                }`}
              >
                排行榜（前 {top20Words.length} 名）
              </button>
            </div>

            <span className="text-xs text-[#5A605C]">
              {displayMode === 'cloud'
                ? '點擊任一關鍵字，開啟匿名代表留言抽屜'
                : `依${metric === 'value' ? '總出現次數' : '提及留言數'}排序，點擊任一詞條查閱代表留言`}
            </span>
          </div>

          {/* Small-sample methodological caution when slice is very small */}
          {currentSlice.sampleCount <= 10 && (
            <div className="mt-4 border border-[#CE8351]/40 bg-[#F7F5F0] px-4 py-2.5 text-xs text-[#5A605C]">
              提醒：目前條件「{platformFilter} × {viewpointFilter}」僅包含{' '}
              <span className="font-num font-semibold text-[#202522]">
                {currentSlice.sampleCount}
              </span>{' '}
              則有效留言，詞頻易受單一長文影響，建議搭配「提及留言數」指標檢視。
            </div>
          )}

          {/* Main Interactive Stage: Switchable Word Cloud / Top 20 Ranking */}
          <div className="mt-5">
            {displayMode === 'cloud' ? (
              <div className="min-w-0 border border-[#D8D2C7] bg-[#F7F5F0]">
                <WordCloudCanvas
                  words={filteredCloudWords}
                  metric={metric}
                  viewpoint={viewpointFilter}
                  selectedWordText={selectedWord?.text ?? null}
                  onSelectWord={(w) => setSelectedWord(w)}
                />
              </div>
            ) : (
              <div className="min-w-0 border border-[#D8D2C7] bg-[#F7F5F0]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8D2C7] px-4 py-2.5 min-h-[42px]">
                  <h4 className="text-xs font-semibold tracking-wide text-[#202522]">
                    前 {top20Words.length} 名詞頻排行榜
                  </h4>
                  <span className="text-[11px] text-[#8B8F8C]">
                    依{metric === 'value' ? '總出現次數' : '提及留言數'}排序（原資料數值）
                  </span>
                </div>

                {top20Words.length === 0 ? (
                  <div className="py-12 text-center text-sm text-[#8B8F8C]">
                    此篩選條件下無詞彙資料
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 divide-y divide-[#EAE6DF] md:divide-y-0">
                    {top20Words.map((item, idx) => {
                      const isSelected = selectedWord?.text === item.text;
                      const pctWidth = Math.max(
                        4,
                        Math.round((item[metric] / maxTopMetric) * 100),
                      );

                      return (
                        <button
                          key={item.text}
                          type="button"
                          onClick={() => setSelectedWord(item)}
                          className={`w-full text-left px-4 py-3 min-h-[48px] flex items-center gap-3 md:border-b md:border-[#EAE6DF] md:odd:border-r transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#508BA2] ${
                            isSelected
                              ? 'bg-[#EAE6DF]/90'
                              : 'hover:bg-[#EAE6DF]/45'
                          }`}
                        >
                          <span className="font-num text-[11px] text-[#8B8F8C] w-5 shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="flex items-center gap-1.5 min-w-0">
                                <span
                                  className={`text-sm truncate ${
                                    isResearchCoreKeyword(item.text)
                                      ? 'font-semibold text-[#202522]'
                                      : 'font-normal text-[#5A605C]'
                                  }`}
                                >
                                  {item.text}
                                </span>
                                {isResearchCoreKeyword(item.text) && (
                                  <span
                                    aria-hidden="true"
                                    className="inline-block h-1.5 w-1.5 shrink-0"
                                    style={{ backgroundColor: activeAccent }}
                                  />
                                )}
                              </span>
                              <span className="font-num text-xs text-[#5A605C] shrink-0">
                                {metric === 'value' ? (
                                  <>
                                    <strong className="font-semibold text-[#202522]">
                                      {item.value}
                                    </strong>{' '}
                                    次
                                    <span className="text-[#A0A0A0] ml-1.5">
                                      ({item.docCount} 則)
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <strong className="font-semibold text-[#202522]">
                                      {item.docCount}
                                    </strong>{' '}
                                    則
                                    <span className="text-[#A0A0A0] ml-1.5">
                                      ({item.value} 次)
                                    </span>
                                  </>
                                )}
                              </span>
                            </div>
                            <div className="mt-1.5 h-[3px] w-full bg-[#EAE6DF] overflow-hidden">
                              <div
                                className="h-full transition-all duration-200"
                                style={{
                                  width: `${pctWidth}%`,
                                  backgroundColor: activeAccent,
                                }}
                              />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <ResearchNote
            sampleSize={`全部 n = 253（目前檢視 n = ${currentSlice.sampleCount}）`}
            denominator="各篩選組合下經停用詞過濾之有效留言詞頻（未更動原始次數）"
            source="三平台公開貼文留言（wordcloud.json、anonymousComments.json）"
            takeaways={[
              '已濾除副詞、代名詞與泛用動詞，聚焦經濟、居住、育兒、職場與個人價值等研究關鍵詞。',
              '「出現次數」反映詞彙強度，「提及留言數」更能呈現跨留言共識。',
            ]}
            limitations={[
              '本專題分析的是本次蒐集與篩選的社群留言樣本，反映樣本中的討論情況，不能直接代表所有育齡者或全體民眾。',
              '文字雲屬探索性描述統計，總出現次數易受單篇長文拉高；部分交叉條件樣本偏小（如 n ≤ 10），建議搭配「提及留言數」檢視。',
            ]}
          />
        </div>
      </div>

      {/* Responsive Slide-over (Desktop Right) / Bottom Sheet (Mobile) Comment Drawer */}
      <CommentDrawer
        word={selectedWord}
        comments={selectedComments}
        platformFilter={platformFilter}
        viewpointFilter={viewpointFilter}
        onClose={() => setSelectedWord(null)}
      />
    </section>
  );
}
