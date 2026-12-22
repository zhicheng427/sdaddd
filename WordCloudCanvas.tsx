import { useEffect, useMemo, useRef, useState } from 'react';
import CloudLayout, { PlacedSprite } from 'd3-cloud';
import { SEMANTIC_COLORS, ViewpointFilter, WordCloudWord, WordMetric } from '../types/data';
import { filterAndRankWords, isResearchCoreKeyword } from '../utils/wordCloudFilter';

interface WordDatum {
  raw: WordCloudWord;
  rank: number;
  isCore: boolean;
}

type LayoutWord = PlacedSprite<WordDatum, never>;

interface WordCloudCanvasProps {
  words: WordCloudWord[];
  metric: WordMetric;
  viewpoint: ViewpointFilter;
  selectedWordText: string | null;
  onSelectWord: (word: WordCloudWord) => void;
}

function createSeededRandom(seedStr: string): () => number {
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let state = hash >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function getWordColor(
  rank: number,
  viewpoint: ViewpointFilter,
  isSelected: boolean,
  isCore: boolean,
): string {
  if (isSelected) return '#202522';

  if (viewpoint === '不想生') {
    if (!isCore) return '#8B9A9F';
    const shades = ['#386E84', '#508BA2', '#202522', '#649BB0'];
    return shades[rank % shades.length];
  }
  if (viewpoint === '不敢生') {
    if (!isCore) return '#A68D7D';
    const shades = ['#B56C3C', '#CE8351', '#202522', '#9C623D'];
    return shades[rank % shades.length];
  }
  if (viewpoint === '兩者並陳') {
    if (!isCore) return '#9A93A3';
    const shades = ['#6F6082', '#88799B', '#202522', '#7A6E88'];
    return shades[rank % shades.length];
  }

  // '全部' — emphasize research-core terms in ink & semantic hues; softer stone for peripheral words
  if (!isCore) return '#848885';
  if (rank < 3) return '#202522';
  const editorialPalette = [
    SEMANTIC_COLORS.不想生,
    SEMANTIC_COLORS.不敢生,
    '#202522',
    SEMANTIC_COLORS.兩者並陳,
    '#3B423E',
  ];
  return editorialPalette[rank % editorialPalette.length];
}

export function WordCloudCanvas({
  words,
  metric,
  viewpoint,
  selectedWordText,
  onSelectWord,
}: WordCloudCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dimensions, setDimensions] = useState({ width: 640, height: 420 });
  const [layoutWords, setLayoutWords] = useState<LayoutWord[]>([]);
  const [hoveredWord, setHoveredWord] = useState<WordCloudWord | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      const width = Math.max(260, Math.floor(rect.width));
      const height = width < 480 ? 320 : width < 768 ? 380 : 440;
      setDimensions((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height },
      );
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const sortedWords = useMemo(() => {
    return filterAndRankWords(words, metric, 52);
  }, [words, metric]);

  useEffect(() => {
    if (sortedWords.length === 0) {
      setLayoutWords([]);
      return;
    }

    const values = sortedWords.map((w) => w[metric]);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const isNarrow = dimensions.width < 480;
    const isCompact = dimensions.width < 680;
    const minFont = isNarrow ? 12 : 14;
    const maxFont = isNarrow ? 30 : isCompact ? 40 : 54;

    const scaleFont = (val: number) => {
      if (maxVal === minVal) {
        return isNarrow ? 18 : 24;
      }
      const ratio = (Math.sqrt(val) - Math.sqrt(minVal)) / (Math.sqrt(maxVal) - Math.sqrt(minVal));
      return Math.round(minFont + ratio * (maxFont - minFont));
    };

    const seedKey = `${viewpoint}-${metric}-${sortedWords.length}-${sortedWords[0]?.text ?? ''}`;
    const layout = new CloudLayout()
      .size([Math.max(220, dimensions.width - 28), Math.max(240, dimensions.height - 24)])
      .overflow(false)
      .strategy('archimedean')
      .random(createSeededRandom(seedKey));

    const placed: LayoutWord[] = [];

    sortedWords.forEach((raw, idx) => {
      const isCore = isResearchCoreKeyword(raw.text);
      const fontSize = scaleFont(raw[metric]);
      const font =
        isCore && idx < 16
          ? '"Noto Serif TC", Georgia, serif'
          : '"Noto Sans TC", sans-serif';
      const fontWeight = isCore ? (idx < 8 ? 700 : 600) : 400;
      const sprite = layout.getSprite<WordDatum>(raw.text, {
        font,
        fontWeight,
        fontSize,
        rotate: 0,
        padding: isNarrow ? 4 : 6,
        datum: { raw, rank: idx, isCore },
      });

      if (!sprite) return;
      const placedSprite = layout.place(sprite);
      if (placedSprite) {
        placed.push(placedSprite);
      }
    });

    setLayoutWords(placed);
  }, [sortedWords, metric, viewpoint, dimensions.width, dimensions.height]);

  return (
    <div className="relative flex flex-col">
      {/* Subtle live hover status bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8D2C7] px-4 py-2.5 text-xs text-[#5A605C] min-h-[40px]">
        {hoveredWord ? (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#202522]">
            <span className="font-editorial font-semibold text-sm">{hoveredWord.text}</span>
            <span aria-hidden="true" className="text-[#D8D2C7]">
              ·
            </span>
            <span className="font-num">出現 {hoveredWord.value} 次</span>
            <span aria-hidden="true" className="text-[#D8D2C7]">
              ·
            </span>
            <span className="font-num">提及 {hoveredWord.docCount} 則留言</span>
            <span aria-hidden="true" className="text-[#D8D2C7]">
              ·
            </span>
            <span className="text-[#508BA2]">點擊展開代表留言</span>
          </div>
        ) : (
          <span>點擊任一關鍵字，開啟匿名代表留言抽屜</span>
        )}
        <span className="font-num text-[11px] text-[#8B8F8C]">
          顯示 {layoutWords.length} 個詞彙
        </span>
      </div>

      {/* SVG Word Cloud Stage */}
      <div
        ref={containerRef}
        className="relative w-full bg-[#F7F5F0] overflow-hidden select-none"
        style={{ height: `${dimensions.height}px` }}
      >
        {sortedWords.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-[#8B8F8C]">
            此篩選條件下無詞彙資料
          </div>
        ) : (
          <svg
            width={dimensions.width}
            height={dimensions.height}
            viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
            role="img"
            aria-label="社群留言互動文字雲，點擊關鍵字可閱讀代表留言"
            className="block h-full w-full"
          >
            <g transform={`translate(${dimensions.width / 2},${dimensions.height / 2})`}>
              {layoutWords.map((word) => {
                const { raw, rank, isCore } = word.datum;
                const isSelected = selectedWordText === raw.text;
                const isHovered = hoveredWord?.text === raw.text;
                const fill = getWordColor(rank, viewpoint, isSelected, isCore);
                const opacity = hoveredWord && !isHovered && !isSelected ? 0.32 : 1;

                return (
                  <g
                    key={raw.text}
                    transform={`translate(${word.x},${word.y}) rotate(${word.rotate})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${raw.text}：出現 ${raw.value} 次，提及 ${raw.docCount} 則留言`}
                    onClick={() => onSelectWord(raw)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectWord(raw);
                      }
                    }}
                    onMouseEnter={() => setHoveredWord(raw)}
                    onMouseLeave={() => setHoveredWord(null)}
                    onFocus={() => setHoveredWord(raw)}
                    onBlur={() => setHoveredWord(null)}
                    className="cursor-pointer focus:outline-none"
                  >
                    <title>
                      {`${raw.text}｜出現 ${raw.value} 次｜提及 ${raw.docCount} 則留言`}
                    </title>
                    <text
                      textAnchor="middle"
                      style={{
                        fontSize: `${word.size}px`,
                        fontFamily: word.font,
                        fontWeight: word.weight,
                        fill,
                        opacity,
                        transition: 'opacity 160ms ease, fill 160ms ease',
                        textDecoration: isSelected || isHovered ? 'underline' : 'none',
                        textUnderlineOffset: '4px',
                      }}
                    >
                      {raw.text}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        )}
      </div>
    </div>
  );
}
