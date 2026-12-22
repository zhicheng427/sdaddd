import { ArrowDown, Compass } from 'lucide-react';
import populationRaw from '../data/population.json';
import researchRaw from '../data/research.json';
import { PopulationData, ResearchData, SEMANTIC_COLORS } from '../types/data';
import { useReducedMotion } from '../hooks/useReducedMotion';

const population = populationRaw as PopulationData;
const research = researchRaw as ResearchData;

export function Chapter01Hero() {
  const reducedMotion = useReducedMotion();

  const handleExplore = () => {
    const target = document.getElementById('chapter-02');
    if (!target) return;
    target.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleJumpNewsgame = () => {
    const target = document.getElementById('newsgame');
    if (!target) return;
    target.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  // Single authentic trajectory curve derived directly from population.json (2015–2025)
  const births = population.births;
  const maxCount = Math.max(...births.map((b) => b.count));
  const minCount = Math.min(...births.map((b) => b.count));
  const range = maxCount - minCount || 1;

  const curvePoints = births
    .map((item, idx) => {
      const x = 72 + (idx / (births.length - 1)) * 1056;
      const normalized = (item.count - minCount) / range;
      const y = 395 - normalized * 230;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const areaPoints = `72,430 ${curvePoints} 1128,430`;

  const firstBirth = births[0];
  const lastBirth = births[births.length - 1];

  return (
    <section
      id="chapter-01"
      className="relative min-h-[100svh] flex flex-col justify-between paper-grain pt-20 sm:pt-24 pb-8 sm:pb-12 overflow-hidden border-b border-[#D8D2C7]"
    >
      {/* Subtle single-line editorial birth trajectory backdrop derived from population.json */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <svg
          viewBox="0 0 1200 540"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full opacity-75"
        >
          <defs>
            <linearGradient id="heroBirthArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#CE8351" stopOpacity="0.09" />
              <stop offset="100%" stopColor="#F7F5F0" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Horizontal reference measure hairlines */}
          <line x1="0" y1="165" x2="1200" y2="165" stroke="#D8D2C7" strokeWidth="0.75" strokeDasharray="3 6" />
          <line x1="0" y1="280" x2="1200" y2="280" stroke="#D8D2C7" strokeWidth="0.75" strokeDasharray="3 6" />
          <line x1="0" y1="395" x2="1200" y2="395" stroke="#D8D2C7" strokeWidth="0.75" strokeDasharray="3 6" />

          {/* Subtle translucent wash beneath the single real birth curve */}
          <polygon points={areaPoints} fill="url(#heroBirthArea)" />

          {/* Authentic 2015–2025 birth trajectory line */}
          <polyline
            fill="none"
            stroke="#202522"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            points={curvePoints}
          />

          {/* Yearly nodes along the trajectory */}
          {births.map((item, idx) => {
            const x = 72 + (idx / (births.length - 1)) * 1056;
            const normalized = (item.count - minCount) / range;
            const y = 395 - normalized * 230;
            const isFirst = idx === 0;
            const isLast = idx === births.length - 1;
            return (
              <circle
                key={item.year}
                cx={x}
                cy={y}
                r={isFirst || isLast ? 4.2 : 2.2}
                fill={isLast ? '#CE8351' : isFirst ? '#508BA2' : '#202522'}
                fillOpacity={isFirst || isLast ? 0.65 : 0.22}
              />
            );
          })}
        </svg>
      </div>

      {/* Top Broadsheet Masthead Strip */}
      <div className="relative z-10 mx-auto w-full max-w-[1160px] px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 border-y border-[#D8D2C7] py-2.5 text-xs text-[#5A605C]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-num tracking-[0.14em] text-[#202522] font-medium">
              CHAPTER 01
            </span>
            <span aria-hidden="true" className="text-[#A0A0A0]">
              ·
            </span>
            <span>淡江大學大眾傳播學系「光宗耀組」</span>
            <span aria-hidden="true" className="hidden sm:inline text-[#A0A0A0]">
              ·
            </span>
            <span className="hidden sm:inline">互動式資料新聞專題</span>
          </div>
          <div className="font-num text-[#5A605C] tracking-wide">
            {firstBirth.year}–{lastBirth.year} 人口趨勢 ／ {research.sampleSummary.totalRaw} 則社群樣本
          </div>
        </div>
      </div>

      {/* Center Hero Typographic Composition */}
      <div className="relative z-10 mx-auto w-full max-w-[1160px] px-5 sm:px-8 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <div className="lg:col-span-8">
            <p className="text-xs sm:text-[13px] tracking-[0.18em] text-[#5A605C] mb-4 sm:mb-5">
              台灣少子化世代的真實語境
            </p>
            <h1 className="font-editorial text-balance text-[2.35rem] leading-[1.16] sm:text-[3.5rem] lg:text-[4.65rem] font-semibold tracking-[-0.02em] text-[#202522]">
              不生，是
              <span className="text-[#508BA2]">不想</span>
              ，
              <br className="hidden sm:inline" />
              還是
              <span className="text-[#CE8351]">不敢</span>
              ？
            </h1>
            <p className="mt-5 sm:mt-7 font-editorial text-base sm:text-xl lg:text-[21px] leading-[1.65] text-[#202522]/85 max-w-2xl">
              台灣新生兒十年間減少近半。我們整理{' '}
              <span className="font-num font-semibold text-[#202522]">
                {research.sampleSummary.totalRaw}
              </span>{' '}
              則跨平台社群留言，從真實討論拆解不生背後的自主選擇與現實顧慮。
            </p>
          </div>

          {/* Right Editorial Margin Lede & Color Legend */}
          <div className="lg:col-span-4 border-t border-[#D8D2C7] pt-5 lg:pt-0 lg:border-t-0 lg:border-l lg:border-[#D8D2C7] lg:pl-8">
            <p className="text-[14.5px] sm:text-[15px] leading-[1.8] text-[#202522]/80">
              「買不起房」並非唯一說法。在{' '}
              <span className="font-num font-medium text-[#202522]">
                {research.sampleSummary.valid}
              </span>{' '}
              則有效樣本中，討論呈現兩條主要脈絡：有人談論現實門檻帶來的顧慮，也有人明確選擇重視個人生活。
            </p>

            {/* Semantic Palette Key */}
            <div className="mt-5 pt-4 border-t border-[#D8D2C7]">
              <p className="text-[11px] tracking-[0.14em] text-[#8B8F8C] mb-2.5">
                全站語意色標（中性分類，無價值優劣暗示）
              </p>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-[#202522]/85">
                {(
                  [
                    ['不想生', SEMANTIC_COLORS.不想生],
                    ['不敢生', SEMANTIC_COLORS.不敢生],
                    ['兩者並陳', SEMANTIC_COLORS.兩者並陳],
                    ['中性資訊', SEMANTIC_COLORS.中性資訊],
                  ] as const
                ).map(([label, hex]) => (
                  <li key={label} className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="inline-block h-[3px] w-5 shrink-0"
                      style={{ backgroundColor: hex }}
                    />
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Data Reading Strip & Explore CTA (100% bound to JSON) */}
      <div className="relative z-10 mx-auto w-full max-w-[1160px] px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 border-t border-[#D8D2C7] pt-5">
          <dl className="grid grid-cols-3 gap-4 sm:gap-8 text-xs">
            <div>
              <dt className="text-[11px] text-[#8B8F8C] font-num">
                {firstBirth.year} → {lastBirth.year} 出生數
              </dt>
              <dd className="mt-1 font-num text-sm sm:text-base font-semibold text-[#202522]">
                {lastBirth.count.toLocaleString('en-US')}
                <span className="ml-1 text-[11px] font-normal text-[#8B8F8C]">人</span>
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#8B8F8C]">十年變動</dt>
              <dd className="mt-1 font-num text-sm sm:text-base font-semibold text-[#CE8351]">
                {population.decline2015To2025Pct}%
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#8B8F8C]">有效社群樣本</dt>
              <dd className="mt-1 font-num text-sm sm:text-base font-semibold text-[#508BA2]">
                {research.sampleSummary.valid}
                <span className="ml-1 text-[11px] font-normal text-[#8B8F8C]">
                  / {research.sampleSummary.totalRaw} 則
                </span>
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
            <button
              type="button"
              onClick={handleJumpNewsgame}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] border border-[#D8D2C7] bg-[#F7F5F0] text-[#202522] text-sm font-medium tracking-wide hover:border-[#202522] hover:bg-[#EAE6DF] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#508BA2]"
            >
              <Compass className="h-4 w-4 text-[#508BA2]" aria-hidden="true" />
              <span>玩 3 分鐘新聞小遊戲</span>
            </button>
            <button
              type="button"
              onClick={handleExplore}
              className="inline-flex items-center justify-center gap-2.5 px-5 py-2.5 min-h-[44px] border border-[#202522] bg-[#202522] text-[#F7F5F0] text-sm font-medium tracking-wide hover:bg-[#F7F5F0] hover:text-[#202522] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#508BA2]"
            >
              <span>向下探索數據</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
