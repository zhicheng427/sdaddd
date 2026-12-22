import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import populationRaw from '../data/population.json';
import { PopulationData } from '../types/data';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ResearchNote } from './ResearchNote';

const population = populationRaw as PopulationData;

interface AnimatedCounterProps {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  trigger: boolean;
  reducedMotion: boolean;
}

function AnimatedCounter({
  target,
  decimals = 0,
  prefix = '',
  suffix = '',
  trigger,
  reducedMotion,
}: AnimatedCounterProps) {
  const [displayValue, setDisplayValue] = useState<number>(reducedMotion ? target : 0);

  useEffect(() => {
    if (!trigger) return;
    if (reducedMotion) {
      setDisplayValue(target);
      return;
    }

    let rafId = 0;
    const duration = 1100;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(target * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplayValue(target);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, trigger, reducedMotion]);

  const formatted =
    decimals > 0
      ? displayValue.toFixed(decimals)
      : Math.round(displayValue).toLocaleString('en-US');

  return (
    <span className="font-num tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

interface ChartPoint {
  year: number;
  count: number;
  yoyPct: number | null;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartPoint }>;
}

function PopulationTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="border border-[#202522]/25 bg-[#F7F5F0]/98 px-4 py-3 text-xs text-[#202522] shadow-[0_6px_20px_rgba(32,37,34,0.08)]">
      <div className="font-num text-[11px] tracking-[0.12em] text-[#5A605C]">
        {item.year} 年
      </div>
      <div className="mt-1 font-num text-lg font-semibold text-[#202522]">
        {item.count.toLocaleString('en-US')}{' '}
        <span className="text-xs font-normal text-[#5A605C]">人</span>
      </div>
      {item.yoyPct !== null ? (
        <div className="mt-1 font-num text-[#CE8351]">
          較前一年 {item.yoyPct > 0 ? `+${item.yoyPct.toFixed(1)}%` : `${item.yoyPct.toFixed(1)}%`}
        </div>
      ) : (
        <div className="mt-1 text-[#8B8F8C]">統計基準起始年</div>
      )}
    </div>
  );
}

export function Chapter02Population() {
  const reducedMotion = useReducedMotion();
  const kpiRef = useRef<HTMLDivElement | null>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number>(
    population.births[population.births.length - 1].year,
  );

  useEffect(() => {
    if (reducedMotion) {
      setHasEntered(true);
      return;
    }
    const el = kpiRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const chartData: ChartPoint[] = useMemo(() => {
    return population.births.map((item, idx) => {
      if (idx === 0) {
        return { ...item, yoyPct: null };
      }
      const prev = population.births[idx - 1].count;
      const yoyPct = ((item.count - prev) / prev) * 100;
      return { ...item, yoyPct };
    });
  }, []);

  const firstRecord = population.births[0];
  const lastRecord = population.births[population.births.length - 1];
  const activePoint =
    chartData.find((d) => d.year === selectedYear) ?? chartData[chartData.length - 1];

  return (
    <section
      id="chapter-02"
      className="scroll-mt-16 py-16 sm:py-24 border-b border-[#D8D2C7]"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        {/* Chapter Masthead */}
        <div className="max-w-3xl">
          <p className="font-num text-xs tracking-[0.16em] text-[#5A605C]">
            CHAPTER 02 · 宏觀人口趨勢
          </p>
          <h2 className="mt-3 font-editorial text-balance text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.25] text-[#202522]">
            正在消失的新生人口
          </h2>
          <p className="mt-4 text-[15px] sm:text-base leading-[1.8] text-[#202522]/80 max-w-[60ch]">
            <span className="font-num">{firstRecord.year}</span> 至{' '}
            <span className="font-num">{lastRecord.year}</span> 年，台灣出生人數逐年下滑、未見回升；{' '}
            <span className="font-num">2024–2025</span> 單年降幅更達{' '}
            <span className="font-num font-semibold text-[#CE8351]">
              {population.decline2024To2025Pct}%
            </span>
            。
          </p>
        </div>

        {/* 4-Column Animated KPI Strip */}
        <div
          ref={kpiRef}
          className="mt-12 grid grid-cols-2 lg:grid-cols-4 border-y border-[#D8D2C7]"
        >
          <div className="py-5 sm:py-6 pr-4 sm:pr-6 border-b border-r border-[#D8D2C7] lg:border-b-0 min-w-0">
            <div className="text-xs tracking-[0.06em] sm:tracking-[0.08em] text-[#5A605C]">
              {firstRecord.year} 年出生人數
            </div>
            <div className="mt-2 text-2xl sm:text-[34px] lg:text-[36px] font-semibold tracking-tight text-[#202522]">
              <AnimatedCounter
                target={firstRecord.count}
                trigger={hasEntered}
                reducedMotion={reducedMotion}
              />
            </div>
            <div className="mt-1.5 text-xs text-[#8B8F8C]">十年前基準規模（人）</div>
          </div>

          <div className="py-5 sm:py-6 pl-4 sm:px-6 border-b border-[#D8D2C7] lg:border-b-0 lg:border-r min-w-0">
            <div className="text-xs tracking-[0.06em] sm:tracking-[0.08em] text-[#5A605C]">
              {lastRecord.year} 年出生人數
            </div>
            <div className="mt-2 text-2xl sm:text-[34px] lg:text-[36px] font-semibold tracking-tight text-[#CE8351]">
              <AnimatedCounter
                target={lastRecord.count}
                trigger={hasEntered}
                reducedMotion={reducedMotion}
              />
            </div>
            <div className="mt-1.5 text-xs text-[#8B8F8C]">逼近十萬人關卡（人）</div>
          </div>

          <div className="py-5 sm:py-6 pr-4 sm:pr-6 lg:px-6 border-r border-[#D8D2C7] min-w-0">
            <div className="text-xs tracking-[0.06em] sm:tracking-[0.08em] text-[#5A605C]">
              2015–2025 十年降幅
            </div>
            <div className="mt-2 text-2xl sm:text-[34px] lg:text-[36px] font-semibold tracking-tight text-[#202522]">
              <AnimatedCounter
                target={Math.abs(population.decline2015To2025Pct)}
                decimals={1}
                prefix="-"
                suffix="%"
                trigger={hasEntered}
                reducedMotion={reducedMotion}
              />
            </div>
            <div className="mt-1.5 text-xs text-[#8B8F8C] font-num">
              2024 → 2025 單年變動 {population.decline2024To2025Pct}%
            </div>
          </div>

          <div className="py-5 sm:py-6 pl-4 sm:pl-6 lg:pr-0 min-w-0">
            <div className="text-xs tracking-[0.06em] sm:tracking-[0.08em] text-[#5A605C]">
              2025 參考總生育率（TFR）
            </div>
            <div className="mt-2 text-2xl sm:text-[34px] lg:text-[36px] font-semibold tracking-tight text-[#508BA2]">
              <AnimatedCounter
                target={population.tfr2025Ref}
                decimals={3}
                trigger={hasEntered}
                reducedMotion={reducedMotion}
              />
            </div>
            <div className="mt-1.5 text-xs text-[#8B8F8C]">平均每位育齡婦女生育數</div>
          </div>
        </div>

        {/* Interactive Line Chart Panel */}
        <div className="mt-12 bg-[#EAE6DF]/55 border border-[#D8D2C7] p-5 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#D8D2C7]">
            <div>
              <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C]">
                FIGURE 01 · 2015–2025 TAIWAN ANNUAL BIRTHS
              </p>
              <h3 className="mt-1.5 font-editorial text-xl sm:text-2xl font-semibold text-[#202522]">
                台灣歷年出生人數變化折線圖（2015–2025）
              </h3>
            </div>
            <div className="text-xs text-[#5A605C]">
              滑鼠懸停或點擊年度節點，檢視各年出生數與年增減幅度
            </div>
          </div>

          {/* Selected Year Live Readout (ideal for mobile touch & desktop inspection) */}
          <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 bg-[#F7F5F0] border border-[#D8D2C7] px-4 py-3">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-xs text-[#5A605C]">檢視年度</span>
              <span className="font-num text-base font-semibold text-[#202522]">
                {activePoint.year} 年
              </span>
              <span aria-hidden="true" className="text-[#D8D2C7]">
                ·
              </span>
              <span className="font-num text-base font-semibold text-[#202522]">
                {activePoint.count.toLocaleString('en-US')} 人
              </span>
              {activePoint.yoyPct !== null && (
                <>
                  <span aria-hidden="true" className="text-[#D8D2C7]">
                    ·
                  </span>
                  <span className="font-num text-xs text-[#CE8351]">
                    年變動 {activePoint.yoyPct.toFixed(1)}%
                  </span>
                </>
              )}
            </div>
            <span className="font-num text-xs text-[#8B8F8C]">
              與 2015 年相比：
              {(
                ((activePoint.count - firstRecord.count) / firstRecord.count) *
                100
              ).toFixed(1)}
              %
            </span>
          </div>

          {/* Chart Canvas */}
          <div className="mt-6 h-[310px] sm:h-[380px] w-full min-w-0 overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 20, right: 22, left: 4, bottom: 10 }}
                onClick={(state) => {
                  if (state && state.activeLabel) {
                    setSelectedYear(Number(state.activeLabel));
                  }
                }}
              >
                <CartesianGrid
                  stroke="#D8D2C7"
                  strokeDasharray="3 5"
                  vertical={false}
                />
                <XAxis
                  dataKey="year"
                  tick={{ fill: '#5A605C', fontSize: 12, fontFamily: 'Inter, sans-serif' }}
                  axisLine={{ stroke: '#C8C1B4' }}
                  tickLine={false}
                  dy={8}
                />
                <YAxis
                  domain={[90000, 230000]}
                  ticks={[100000, 140000, 180000, 220000]}
                  tickFormatter={(val: number) => `${Math.round(val / 10000)}萬`}
                  tick={{ fill: '#5A605C', fontSize: 12, fontFamily: 'Inter, Noto Sans TC, sans-serif' }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />
                <ReferenceLine
                  y={100000}
                  stroke="#CE8351"
                  strokeDasharray="4 4"
                  strokeOpacity={0.6}
                  label={{
                    value: '10 萬人參考線',
                    position: 'insideTopRight',
                    fill: '#CE8351',
                    fontSize: 11,
                  }}
                />
                <Tooltip
                  content={<PopulationTooltip />}
                  cursor={{ stroke: '#202522', strokeWidth: 1, strokeDasharray: '3 3' }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#202522"
                  strokeWidth={2.25}
                  isAnimationActive={!reducedMotion}
                  animationDuration={850}
                  dot={(props) => {
                    const { cx, cy, payload } = props;
                    if (typeof cx !== 'number' || typeof cy !== 'number') return <g />;
                    const isSelected = payload.year === selectedYear;
                    const isLast = payload.year === lastRecord.year;
                    return (
                      <circle
                        key={payload.year}
                        cx={cx}
                        cy={cy}
                        r={isSelected ? 6 : isLast ? 5 : 3.5}
                        fill={isLast ? '#CE8351' : isSelected ? '#508BA2' : '#F7F5F0'}
                        stroke={isLast ? '#CE8351' : '#202522'}
                        strokeWidth={isSelected ? 2.5 : 1.8}
                        className="cursor-pointer"
                      />
                    );
                  }}
                  activeDot={{
                    r: 6.5,
                    fill: '#508BA2',
                    stroke: '#F7F5F0',
                    strokeWidth: 2,
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Touch-Friendly Year Selector Strip */}
          <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1">
            {chartData.map((point) => {
              const isSelected = point.year === selectedYear;
              return (
                <button
                  key={point.year}
                  type="button"
                  onClick={() => setSelectedYear(point.year)}
                  className={`font-num px-3 py-1.5 min-h-[40px] text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                    isSelected
                      ? 'border-[#202522] bg-[#202522] text-[#F7F5F0]'
                      : 'border-[#D8D2C7] bg-[#F7F5F0] text-[#5A605C] hover:text-[#202522] hover:border-[#202522]/40'
                  }`}
                >
                  {point.year}
                </button>
              );
            })}
          </div>

          <ResearchNote
            sampleSize="2015–2025 共 11 個年度"
            denominator="全國年度出生人數統計（TFR 0.695 為 2025 參考值）"
            source="台灣歷年出生人數統計整理（2015–2025）"
            takeaways={[
              `十年間出生人數由 ${firstRecord.count.toLocaleString('en-US')} 人降至 ${lastRecord.count.toLocaleString('en-US')} 人，累計變動 ${population.decline2015To2025Pct}%。`,
              `2024 至 2025 年單年變動達 ${population.decline2024To2025Pct}%，逼近十萬人關卡。`,
            ]}
            limitations={[
              '呈現宏觀描述性趨勢，未進一步拆解縣市、胎次或育齡結構。',
              '總生育率（TFR）0.695 為 2025 年度參考值；各項年度統計數據依專題整理之人口資料檔呈現。',
            ]}
          />
        </div>
      </div>
    </section>
  );
}
