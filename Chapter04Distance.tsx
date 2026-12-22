import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import researchRaw from '../data/research.json';
import { ResearchData, SEMANTIC_COLORS, VIEWPOINT_COLOR_MAP } from '../types/data';
import { ResearchNote } from './ResearchNote';
import { useReducedMotion } from '../hooks/useReducedMotion';

const research = researchRaw as ResearchData;

type UnitMode = 'pct' | 'count';

const TOPIC_ORDER = [
  '個人價值',
  '經濟',
  '居住',
  '育兒教育',
  '婚戀家庭',
  '政策制度',
  '職場',
  '其他因素',
] as const;

const VIEWPOINT_KEYS = [
  '不想生',
  '不敢生',
  '兩者並陳',
  '中立評論',
  '支持生育',
  '尚未決定',
  '無法判定',
  '其他',
] as const;

const SENTIMENT_KEYS = ['負向', '中性', '正向', '混合／無法判定', '缺值'] as const;

const SENTIMENT_COLORS: Record<(typeof SENTIMENT_KEYS)[number], string> = {
  負向: '#323A36',
  中性: '#A0A0A0',
  正向: '#AE9F8E',
  '混合／無法判定': '#CBC4B9',
  缺值: 'url(#missingHatch)',
};

const SENTIMENT_SWATCH_BG: Record<(typeof SENTIMENT_KEYS)[number], string> = {
  負向: '#323A36',
  中性: '#A0A0A0',
  正向: '#AE9F8E',
  '混合／無法判定': '#CBC4B9',
  缺值: '#EAE6DF',
};

interface TopicRow {
  topic: string;
  unwillingCount: number;
  unwillingPct: number;
  unwillingMissing: number;
  afraidCount: number;
  afraidPct: number;
  afraidMissing: number;
}

interface PlatformRow {
  platform: 'YouTube' | 'Threads' | 'Dcard';
  valid: number;
  [key: string]: string | number;
}

interface SentimentRow {
  group: '不想生' | '不敢生' | '兩者並陳';
  n: number;
  negativeCount: number;
  negativePct: number;
  missing: number;
  [key: string]: string | number;
}

function TopicTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: TopicRow }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0].payload;

  return (
    <div className="border border-[#202522]/25 bg-[#F7F5F0]/98 px-4 py-3 text-xs text-[#202522] shadow-[0_6px_20px_rgba(32,37,34,0.08)] min-w-[210px]">
      <div className="font-editorial text-sm font-semibold text-[#202522] pb-2 border-b border-[#D8D2C7]">
        討論面向：{row.topic}
      </div>
      <div className="mt-2.5 space-y-2 font-num">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 font-sans">
            <span className="inline-block h-2.5 w-2.5 bg-[#508BA2]" />
            不想生 (n=83)
          </span>
          <span className="font-semibold">
            {row.unwillingPct.toFixed(1)}% ({row.unwillingCount} 則)
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 font-sans">
            <span className="inline-block h-2.5 w-2.5 bg-[#CE8351]" />
            不敢生 (n=54)
          </span>
          <span className="font-semibold">
            {row.afraidPct.toFixed(1)}% ({row.afraidCount} 則)
          </span>
        </div>
      </div>
      {(row.unwillingMissing > 0 || row.afraidMissing > 0) && (
        <div className="mt-2.5 pt-2 border-t border-[#EAE6DF] text-[11px] text-[#5A605C]">
          缺值註記：
          {row.unwillingMissing > 0 ? `不想生缺值 ${row.unwillingMissing} 筆` : ''}
          {row.unwillingMissing > 0 && row.afraidMissing > 0 ? '；' : ''}
          {row.afraidMissing > 0 ? `不敢生缺值 ${row.afraidMissing} 筆` : ''}
        </div>
      )}
    </div>
  );
}

function PlatformTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: PlatformRow }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0].payload;

  return (
    <div className="border border-[#202522]/25 bg-[#F7F5F0]/98 px-4 py-3 text-xs text-[#202522] shadow-[0_6px_20px_rgba(32,37,34,0.08)] min-w-[230px]">
      <div className="flex items-baseline justify-between gap-3 pb-2 border-b border-[#D8D2C7]">
        <span className="font-num text-sm font-semibold">{row.platform}</span>
        <span className="font-num text-[11px] text-[#5A605C]">有效 n = {row.valid}</span>
      </div>
      <ul className="mt-2 space-y-1.5 font-num">
        {VIEWPOINT_KEYS.map((key) => {
          const count = Number(row[`count_${key}`] ?? 0);
          const pct = Number(row[`pct_${key}`] ?? 0);
          return (
            <li key={key} className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 font-sans text-[#202522]/90">
                <span
                  className="inline-block h-2.5 w-2.5 shrink-0"
                  style={{ backgroundColor: VIEWPOINT_COLOR_MAP[key] }}
                />
                {key}
              </span>
              <span>
                <strong className="font-semibold">{pct.toFixed(1)}%</strong>{' '}
                <span className="text-[#8B8F8C]">({count})</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SentimentTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: SentimentRow }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0].payload;

  return (
    <div className="border border-[#202522]/25 bg-[#F7F5F0]/98 px-4 py-3 text-xs text-[#202522] shadow-[0_6px_20px_rgba(32,37,34,0.08)] min-w-[230px]">
      <div className="flex items-baseline justify-between gap-3 pb-2 border-b border-[#D8D2C7]">
        <span className="font-editorial text-sm font-semibold">{row.group}</span>
        <span className="font-num text-[11px] text-[#5A605C]">n = {row.n}</span>
      </div>
      <ul className="mt-2 space-y-1.5 font-num">
        {SENTIMENT_KEYS.map((key) => {
          const count = Number(row[`count_${key}`] ?? 0);
          const pct = Number(row[`pct_${key}`] ?? 0);
          if (count === 0 && key !== '缺值') return null;
          if (count === 0 && key === '缺值') return null;
          return (
            <li key={key} className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 font-sans text-[#202522]/90">
                <span
                  className={`inline-block h-2.5 w-2.5 shrink-0 ${
                    key === '缺值' ? 'border border-dashed border-[#5A605C]' : ''
                  }`}
                  style={{ backgroundColor: SENTIMENT_SWATCH_BG[key] }}
                />
                {key}
              </span>
              <span>
                <strong className="font-semibold">{pct.toFixed(1)}%</strong>{' '}
                <span className="text-[#8B8F8C]">({count} 則)</span>
              </span>
            </li>
          );
        })}
      </ul>
      {row.missing > 0 && (
        <div className="mt-2.5 pt-2 border-t border-[#EAE6DF] text-[11px] text-[#CE8351]">
          註：此群組含 {row.missing} 筆情緒缺值，已獨立列示。
        </div>
      )}
    </div>
  );
}

export function Chapter04Distance() {
  const [topicUnit, setTopicUnit] = useState<UnitMode>('pct');
  const [platformUnit, setPlatformUnit] = useState<UnitMode>('pct');
  const [sentimentUnit, setSentimentUnit] = useState<UnitMode>('pct');
  const reducedMotion = useReducedMotion();

  const unwillingGroup = research.topicComparison.不想生;
  const afraidGroup = research.topicComparison.不敢生;

  // Chart 1 data
  const topicData: TopicRow[] = useMemo(() => {
    return TOPIC_ORDER.map((topic) => {
      const u = unwillingGroup.topics[topic];
      const a = afraidGroup.topics[topic];
      return {
        topic,
        unwillingCount: u.count,
        unwillingPct: u.pctTotal,
        unwillingMissing: u.missing,
        afraidCount: a.count,
        afraidPct: a.pctTotal,
        afraidMissing: a.missing,
      };
    });
  }, [unwillingGroup, afraidGroup]);

  // Chart 2 data
  const platformData: PlatformRow[] = useMemo(() => {
    const names: Array<'Threads' | 'Dcard' | 'YouTube'> = ['Threads', 'Dcard', 'YouTube'];
    return names.map((name) => {
      const p = research.platforms[name];
      const row: PlatformRow = {
        platform: name,
        valid: p.valid,
      };
      VIEWPOINT_KEYS.forEach((key) => {
        const count = p.viewpoints[key] ?? 0;
        const pct = Number(((count / p.valid) * 100).toFixed(1));
        row[`count_${key}`] = count;
        row[`pct_${key}`] = pct;
      });
      return row;
    });
  }, []);

  // Chart 3 data
  const sentimentData: SentimentRow[] = useMemo(() => {
    const groups: Array<'不想生' | '不敢生' | '兩者並陳'> = ['不想生', '不敢生', '兩者並陳'];
    return groups.map((group) => {
      const s = research.sentiment[group];
      const row: SentimentRow = {
        group,
        n: s.n,
        negativeCount: s.negativeCount,
        negativePct: s.negativePct,
        missing: s.missing,
      };
      SENTIMENT_KEYS.forEach((key) => {
        const count = s.breakdown[key] ?? 0;
        const pct = Number(((count / s.n) * 100).toFixed(1));
        row[`count_${key}`] = count;
        row[`pct_${key}`] = pct;
      });
      return row;
    });
  }, []);

  return (
    <section
      id="chapter-04"
      className="scroll-mt-16 py-16 sm:py-24 border-b border-[#D8D2C7]"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        {/* Chapter Header */}
        <div className="max-w-3xl">
          <p className="font-num text-xs tracking-[0.16em] text-[#5A605C]">
            CHAPTER 04 · 跨觀點結構與情緒分析
          </p>
          <h2 className="mt-3 font-editorial text-balance text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.25] text-[#202522]">
            <span className="text-[#508BA2]">不想生</span>與
            <span className="text-[#CE8351]">不敢生</span>的距離
          </h2>
          <p className="mt-4 text-[15px] sm:text-base leading-[1.8] text-[#202522]/80 max-w-[60ch]">
            走出高頻詞彙後，本章進一步對照樣本中的不想生（<span className="font-num text-[#508BA2] font-semibold">n={unwillingGroup.n}</span>）、不敢生（<span className="font-num text-[#CE8351] font-semibold">n={afraidGroup.n}</span>）與兩者並陳（<span className="font-num text-[#88799B] font-semibold">n={research.sentiment.兩者並陳.n}</span>），從討論面向、平台分布與情緒傾向比較不同立場的差異。
          </p>
        </div>

        {/* ============================================================
            CHART 1: 8-Topic Horizontal Grouped Bar Chart
           ============================================================ */}
        <article className="mt-14 border border-[#D8D2C7] bg-[#EAE6DF]/55 p-5 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#D8D2C7]">
            <div className="max-w-2xl">
              <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C]">
                FIGURE 03 · EIGHT DISCUSSION DIMENSIONS COMPARISON
              </p>
              <h3 className="mt-1.5 font-editorial text-xl sm:text-2xl font-semibold text-[#202522]">
                圖表一：八大討論面向分布比較（不想生 vs 不敢生）
              </h3>
            </div>

            {/* Unit Toggle */}
            <div
              role="group"
              aria-label="圖表一顯示單位切換"
              className="flex gap-1 bg-[#F7F5F0] border border-[#D8D2C7] p-1 self-start lg:self-auto shrink-0"
            >
              <button
                type="button"
                onClick={() => setTopicUnit('pct')}
                aria-pressed={topicUnit === 'pct'}
                className={`px-3 py-2 min-h-[40px] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  topicUnit === 'pct'
                    ? 'bg-[#202522] text-[#F7F5F0]'
                    : 'text-[#5A605C] hover:text-[#202522]'
                }`}
              >
                百分比 (%)
              </button>
              <button
                type="button"
                onClick={() => setTopicUnit('count')}
                aria-pressed={topicUnit === 'count'}
                className={`px-3 py-2 min-h-[40px] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  topicUnit === 'count'
                    ? 'bg-[#202522] text-[#F7F5F0]'
                    : 'text-[#5A605C] hover:text-[#202522]'
                }`}
              >
                件數 (則)
              </button>
            </div>
          </div>

          {/* Inline Legend */}
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#202522]">
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-3 w-3 bg-[#508BA2]" />
              <span>
                不想生（<span className="font-num">n = {unwillingGroup.n}</span>）
              </span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-3 w-3 bg-[#CE8351]" />
              <span>
                不敢生（<span className="font-num">n = {afraidGroup.n}</span>）
              </span>
            </span>
            <span className="text-[#8B8F8C]">※ 單則留言可同時涵蓋多個面向（複選題）</span>
          </div>

          {/* Recharts Horizontal Grouped Bar Chart */}
          <div className="mt-5 h-[430px] sm:h-[470px] w-full min-w-0 bg-[#F7F5F0] border border-[#D8D2C7] p-2.5 sm:p-5 overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topicData}
                layout="vertical"
                margin={{ top: 8, right: 44, left: 0, bottom: 8 }}
                barGap={3}
                barCategoryGap="22%"
              >
                <CartesianGrid
                  stroke="#E5DFD5"
                  strokeDasharray="3 5"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  domain={topicUnit === 'pct' ? [0, 68] : [0, 56]}
                  tickFormatter={(val: number) =>
                    topicUnit === 'pct' ? `${val}%` : `${val}`
                  }
                  tick={{ fill: '#5A605C', fontSize: 11, fontFamily: 'Inter, sans-serif' }}
                  axisLine={{ stroke: '#C8C1B4' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="topic"
                  width={68}
                  tick={{ fill: '#202522', fontSize: 12, fontFamily: 'Noto Sans TC, sans-serif' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={<TopicTooltip />}
                  cursor={{ fill: '#EAE6DF', fillOpacity: 0.6 }}
                />
                <Bar
                  name="不想生"
                  dataKey={topicUnit === 'pct' ? 'unwillingPct' : 'unwillingCount'}
                  fill={SEMANTIC_COLORS.不想生}
                  barSize={14}
                  isAnimationActive={!reducedMotion}
                >
                  <LabelList
                    dataKey={topicUnit === 'pct' ? 'unwillingPct' : 'unwillingCount'}
                    position="right"
                    formatter={(val: unknown) => {
                      const num = Number(val);
                      return topicUnit === 'pct' ? `${num.toFixed(1)}%` : `${num}`;
                    }}
                    style={{
                      fill: '#386E84',
                      fontSize: 11,
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 500,
                    }}
                  />
                </Bar>
                <Bar
                  name="不敢生"
                  dataKey={topicUnit === 'pct' ? 'afraidPct' : 'afraidCount'}
                  fill={SEMANTIC_COLORS.不敢生}
                  barSize={14}
                  isAnimationActive={!reducedMotion}
                >
                  <LabelList
                    dataKey={topicUnit === 'pct' ? 'afraidPct' : 'afraidCount'}
                    position="right"
                    formatter={(val: unknown) => {
                      const num = Number(val);
                      return topicUnit === 'pct' ? `${num.toFixed(1)}%` : `${num}`;
                    }}
                    style={{
                      fill: '#B56C3C',
                      fontSize: 11,
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 500,
                    }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <ResearchNote
            sampleSize="不想生 n = 83、不敢生 n = 54（合計 137 則）"
            denominator="各群組總數為分母（複選題，百分比加總可超過 100%）"
            source="人工內容分析編碼（research.json）"
            takeaways={[
              `樣本中「不想生」過半提及個人價值（${unwillingGroup.topics.個人價值.pctTotal}%），討論多聚焦生活品質與人生自主。`,
              `「不敢生」則集中於經濟（${afraidGroup.topics.經濟.pctTotal}%）與居住（${afraidGroup.topics.居住.pctTotal}%），多指向現實條件門檻。`,
              `育兒教育在兩組樣本中皆占約兩成（${unwillingGroup.topics.育兒教育.pctTotal}% vs ${afraidGroup.topics.育兒教育.pctTotal}%），屬共同關注面向。`,
            ]}
            limitations={[
              '屬描述性樣本比較，未進行統計顯著性檢定，亦不能推論因果關係或全體民眾意見。',
              '缺值註記：不想生「其他因素」缺值 1 筆；不敢生「政策制度」與「其他因素」各缺值 1 筆。',
            ]}
          />
        </article>

        {/* ============================================================
            CHART 2: Cross-Platform 100% Stacked Bar Chart
           ============================================================ */}
        <article className="mt-12 border border-[#D8D2C7] bg-[#EAE6DF]/55 p-5 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#D8D2C7]">
            <div className="max-w-2xl">
              <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C]">
                FIGURE 04 · CROSS-PLATFORM VIEWPOINT COMPOSITION
              </p>
              <h3 className="mt-1.5 font-editorial text-xl sm:text-2xl font-semibold text-[#202522]">
                圖表二：跨平台觀點比較（100% 堆疊長條圖）
              </h3>
            </div>

            {/* Unit Toggle */}
            <div
              role="group"
              aria-label="圖表二顯示單位切換"
              className="flex gap-1 bg-[#F7F5F0] border border-[#D8D2C7] p-1 self-start lg:self-auto shrink-0"
            >
              <button
                type="button"
                onClick={() => setPlatformUnit('pct')}
                aria-pressed={platformUnit === 'pct'}
                className={`px-3 py-2 min-h-[40px] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  platformUnit === 'pct'
                    ? 'bg-[#202522] text-[#F7F5F0]'
                    : 'text-[#5A605C] hover:text-[#202522]'
                }`}
              >
                比例 (100%)
              </button>
              <button
                type="button"
                onClick={() => setPlatformUnit('count')}
                aria-pressed={platformUnit === 'count'}
                className={`px-3 py-2 min-h-[40px] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  platformUnit === 'count'
                    ? 'bg-[#202522] text-[#F7F5F0]'
                    : 'text-[#5A605C] hover:text-[#202522]'
                }`}
              >
                件數 (則)
              </button>
            </div>
          </div>

          {/* Semantic Legend */}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#202522]">
            {VIEWPOINT_KEYS.map((key) => (
              <span key={key} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-2.5 w-2.5 shrink-0"
                  style={{ backgroundColor: VIEWPOINT_COLOR_MAP[key] }}
                />
                <span>{key}</span>
              </span>
            ))}
          </div>

          {/* Stacked Bar Canvas */}
          <div className="mt-5 h-[260px] sm:h-[290px] w-full min-w-0 bg-[#F7F5F0] border border-[#D8D2C7] p-3 sm:p-5 overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={platformData}
                layout="vertical"
                margin={{ top: 10, right: 24, left: 6, bottom: 10 }}
                barCategoryGap="28%"
              >
                <CartesianGrid
                  stroke="#E5DFD5"
                  strokeDasharray="3 5"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  domain={platformUnit === 'pct' ? [0, 100] : [0, 105]}
                  ticks={platformUnit === 'pct' ? [0, 25, 50, 75, 100] : [0, 20, 40, 60, 80, 100]}
                  tickFormatter={(val: number) =>
                    platformUnit === 'pct' ? `${val}%` : `${val}`
                  }
                  tick={{ fill: '#5A605C', fontSize: 12, fontFamily: 'Inter, sans-serif' }}
                  axisLine={{ stroke: '#C8C1B4' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="platform"
                  width={74}
                  tick={{ fill: '#202522', fontSize: 13, fontFamily: 'Inter, sans-serif', fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={<PlatformTooltip />}
                  cursor={{ fill: '#EAE6DF', fillOpacity: 0.5 }}
                />
                {VIEWPOINT_KEYS.map((key) => (
                  <Bar
                    key={key}
                    name={key}
                    dataKey={platformUnit === 'pct' ? `pct_${key}` : `count_${key}`}
                    stackId="platformStack"
                    fill={VIEWPOINT_COLOR_MAP[key]}
                    barSize={32}
                    isAnimationActive={!reducedMotion}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Compact Exact Readout Table for Mobile & Precision Verification */}
          <p className="mt-4 sm:hidden text-[11px] text-[#8B8F8C]">
            ← 左右滑動查看各平台完整比例 →
          </p>
          <div className="mt-2 sm:mt-5 overflow-x-auto border border-[#D8D2C7] bg-[#F7F5F0]">
            <table className="w-full text-left text-xs border-collapse min-w-[520px]">
              <thead>
                <tr className="border-b border-[#D8D2C7] bg-[#EAE6DF]/55 text-[#5A605C]">
                  <th className="py-2.5 px-3 font-medium">平台 (有效樣本)</th>
                  <th className="py-2.5 px-3 font-medium text-[#508BA2]">不想生</th>
                  <th className="py-2.5 px-3 font-medium text-[#CE8351]">不敢生</th>
                  <th className="py-2.5 px-3 font-medium text-[#88799B]">兩者並陳</th>
                  <th className="py-2.5 px-3 font-medium">中立評論</th>
                  <th className="py-2.5 px-3 font-medium">其餘四類合計</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE6DF] font-num">
                {platformData.map((row) => {
                  const restCount =
                    Number(row.count_支持生育) +
                    Number(row.count_尚未決定) +
                    Number(row.count_無法判定) +
                    Number(row.count_其他);
                  const restPct = ((restCount / row.valid) * 100).toFixed(1);
                  return (
                    <tr key={row.platform}>
                      <td className="py-2.5 px-3 font-semibold text-[#202522]">
                        {row.platform}{' '}
                        <span className="font-normal text-[#8B8F8C]">(n={row.valid})</span>
                      </td>
                      <td className="py-2.5 px-3">
                        {platformUnit === 'pct'
                          ? `${Number(row.pct_不想生).toFixed(1)}%`
                          : `${row.count_不想生} 則`}
                      </td>
                      <td className="py-2.5 px-3">
                        {platformUnit === 'pct'
                          ? `${Number(row.pct_不敢生).toFixed(1)}%`
                          : `${row.count_不敢生} 則`}
                      </td>
                      <td className="py-2.5 px-3">
                        {platformUnit === 'pct'
                          ? `${Number(row.pct_兩者並陳).toFixed(1)}%`
                          : `${row.count_兩者並陳} 則`}
                      </td>
                      <td className="py-2.5 px-3">
                        {platformUnit === 'pct'
                          ? `${Number(row.pct_中立評論).toFixed(1)}%`
                          : `${row.count_中立評論} 則`}
                      </td>
                      <td className="py-2.5 px-3 text-[#5A605C]">
                        {platformUnit === 'pct' ? `${restPct}%` : `${restCount} 則`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <ResearchNote
            sampleSize="YouTube n = 61、Threads n = 98、Dcard n = 94（合計 n = 253）"
            denominator="各平台有效留言總數（四捨五入至小數一位）"
            source="三平台各擷取 120 則留言經清洗編碼（research.json）"
            takeaways={[
              `Threads 樣本匯聚較多個人直接表態：不想生占 ${((research.platforms.Threads.viewpoints.不想生 / research.platforms.Threads.valid) * 100).toFixed(1)}%、不敢生占 ${((research.platforms.Threads.viewpoints.不敢生 / research.platforms.Threads.valid) * 100).toFixed(1)}%。`,
              `YouTube（${((research.platforms.YouTube.viewpoints.中立評論 / research.platforms.YouTube.valid) * 100).toFixed(1)}%）與 Dcard（${((research.platforms.Dcard.viewpoints.中立評論 / research.platforms.Dcard.valid) * 100).toFixed(1)}%）樣本則各有超過三成屬於宏觀中立評論。`,
            ]}
            limitations={[
              '各平台僅取單一代表貼文，留言分布容易受原貼文提問框架影響。',
              '屬描述性樣本分布，不能直接代表各平台全體用戶或全體民眾。',
            ]}
          />
        </article>

        {/* ============================================================
            CHART 3: Sentiment Distribution Chart (with missing-value note)
           ============================================================ */}
        <article className="mt-12 border border-[#D8D2C7] bg-[#EAE6DF]/55 p-5 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#D8D2C7]">
            <div className="max-w-2xl">
              <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C]">
                FIGURE 05 · SENTIMENT TENDENCY BY VIEWPOINT
              </p>
              <h3 className="mt-1.5 font-editorial text-xl sm:text-2xl font-semibold text-[#202522]">
                圖表三：三大核心觀點之情緒傾向分布
              </h3>
            </div>

            {/* Unit Toggle */}
            <div
              role="group"
              aria-label="圖表三顯示單位切換"
              className="flex gap-1 bg-[#F7F5F0] border border-[#D8D2C7] p-1 self-start lg:self-auto shrink-0"
            >
              <button
                type="button"
                onClick={() => setSentimentUnit('pct')}
                aria-pressed={sentimentUnit === 'pct'}
                className={`px-3 py-2 min-h-[40px] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  sentimentUnit === 'pct'
                    ? 'bg-[#202522] text-[#F7F5F0]'
                    : 'text-[#5A605C] hover:text-[#202522]'
                }`}
              >
                比例 (%)
              </button>
              <button
                type="button"
                onClick={() => setSentimentUnit('count')}
                aria-pressed={sentimentUnit === 'count'}
                className={`px-3 py-2 min-h-[40px] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  sentimentUnit === 'count'
                    ? 'bg-[#202522] text-[#F7F5F0]'
                    : 'text-[#5A605C] hover:text-[#202522]'
                }`}
              >
                件數 (則)
              </button>
            </div>
          </div>

          {/* 3-Group Negative Sentiment Callout Strip */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {sentimentData.map((item) => {
              const accent = SEMANTIC_COLORS[item.group];
              return (
                <div
                  key={item.group}
                  className="border border-[#D8D2C7] bg-[#F7F5F0] p-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-medium text-[#202522]">
                      <span
                        className="inline-block h-2.5 w-2.5"
                        style={{ backgroundColor: accent }}
                      />
                      {item.group}
                    </span>
                    <span className="font-num text-[#8B8F8C]">n = {item.n}</span>
                  </div>
                  <div className="mt-2.5 flex items-baseline gap-2 font-num">
                    <span className="text-2xl sm:text-[28px] font-semibold text-[#202522]">
                      {item.negativePct}%
                    </span>
                    <span className="text-xs text-[#5A605C]">
                      為負向情緒（{item.negativeCount} 則）
                    </span>
                  </div>
                  <div className="mt-2 text-[11px] text-[#5A605C] font-num">
                    {item.missing > 0 ? (
                      <span className="text-[#CE8351] font-medium">
                        ※ 含 {item.missing} 筆情緒缺值（其餘中性 {item.count_中性}、正向 {item.count_正向}、混合 {item['count_混合／無法判定']}）
                      </span>
                    ) : (
                      <span>
                        中性 {item.count_中性} 則
                        {Number(item.count_正向) > 0 ? ` · 正向 ${item.count_正向} 則` : ''}
                        {Number(item['count_混合／無法判定']) > 0
                          ? ` · 混合 ${item['count_混合／無法判定']} 則`
                          : ''}
                        {' · 缺值 0 筆'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sentiment Legend */}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#202522]">
            {SENTIMENT_KEYS.map((key) => (
              <span key={key} className="inline-flex items-center gap-1.5">
                <span
                  className={`inline-block h-2.5 w-2.5 shrink-0 ${
                    key === '缺值' ? 'border border-dashed border-[#5A605C]' : ''
                  }`}
                  style={{ backgroundColor: SENTIMENT_SWATCH_BG[key] }}
                />
                <span>
                  {key}
                  {key === '缺值' ? '（僅不想生群組 1 筆）' : ''}
                </span>
              </span>
            ))}
          </div>

          {/* Sentiment Stacked Bar Canvas */}
          <div className="mt-4 h-[250px] sm:h-[270px] w-full min-w-0 bg-[#F7F5F0] border border-[#D8D2C7] p-3 sm:p-5 overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sentimentData}
                layout="vertical"
                margin={{ top: 10, right: 24, left: 6, bottom: 10 }}
                barCategoryGap="28%"
              >
                <defs>
                  <pattern
                    id="missingHatch"
                    width="6"
                    height="6"
                    patternTransform="rotate(45 0 0)"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width="6" height="6" fill="#EAE6DF" />
                    <line
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="6"
                      stroke="#7A766E"
                      strokeWidth="1.5"
                    />
                  </pattern>
                </defs>
                <CartesianGrid
                  stroke="#E5DFD5"
                  strokeDasharray="3 5"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  domain={sentimentUnit === 'pct' ? [0, 100] : [0, 90]}
                  ticks={sentimentUnit === 'pct' ? [0, 25, 50, 75, 100] : [0, 20, 40, 60, 80]}
                  tickFormatter={(val: number) =>
                    sentimentUnit === 'pct' ? `${val}%` : `${val}`
                  }
                  tick={{ fill: '#5A605C', fontSize: 12, fontFamily: 'Inter, sans-serif' }}
                  axisLine={{ stroke: '#C8C1B4' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="group"
                  width={74}
                  tick={{ fill: '#202522', fontSize: 13, fontFamily: 'Noto Sans TC, sans-serif', fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={<SentimentTooltip />}
                  cursor={{ fill: '#EAE6DF', fillOpacity: 0.5 }}
                />
                {SENTIMENT_KEYS.map((key) => (
                  <Bar
                    key={key}
                    name={key}
                    dataKey={sentimentUnit === 'pct' ? `pct_${key}` : `count_${key}`}
                    stackId="sentimentStack"
                    fill={SENTIMENT_COLORS[key]}
                    stroke={key === '缺值' ? '#7A766E' : undefined}
                    strokeWidth={key === '缺值' ? 1 : 0}
                    barSize={32}
                    isAnimationActive={!reducedMotion}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>

          <ResearchNote
            sampleSize="不想生 n = 83（含 1 筆缺值）、不敢生 n = 54、兩者並陳 n = 11"
            denominator="沿用原始資料各群組總樣本數為分母（不想生總樣本 83 則、有效情緒填答 82 則，兩者不同）"
            source="人工情緒傾向編碼（research.json）"
            takeaways={[
              `樣本中負向情緒比例依序為不想生（${research.sentiment.不想生.negativePct}%，含 1 筆缺值）、不敢生（${research.sentiment.不敢生.negativePct}%）與兩者並陳（${research.sentiment.兩者並陳.negativePct}%，n = ${research.sentiment.兩者並陳.n}）。`,
              `不想生群組的中性與正向語氣合計 ${(research.sentiment.不想生.breakdown.中性 ?? 0) + (research.sentiment.不想生.breakdown.正向 ?? 0)} 則，非負向表達比例相對較高。`,
              '缺值標示：不想生群組含 1 筆情緒缺值（1.2%，對應 C095）；其餘兩組均無缺值。',
            ]}
            limitations={[
              '情緒屬人工語氣判讀，反諷或簡短網路用語存在判讀邊界；本圖表保留原始資料以總樣本 n = 83 為分母之數值，不另行改以 82 筆重算。',
              '「兩者並陳」僅 n = 11 屬極小樣本，高比例解讀須特別審慎。',
            ]}
          />
        </article>
      </div>
    </section>
  );
}
