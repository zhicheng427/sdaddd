import { useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import proposalsRaw from '../data/proposals.json';
import researchRaw from '../data/research.json';
import {
  MatrixLevel,
  ProposalItem,
  ProposalsData,
  ResearchData,
} from '../types/data';
import { ResearchNote } from './ResearchNote';
import { PendingField, isPendingVerification } from './PendingField';

const proposalsData = proposalsRaw as ProposalsData;
const research = researchRaw as ResearchData;

const MATRIX_DIMENSIONS = [
  '經濟',
  '居住',
  '育兒教育',
  '職場',
  '婚戀家庭',
  '個人價值',
  '政策制度',
] as const;

type MatrixDimension = (typeof MATRIX_DIMENSIONS)[number];

interface LevelStyle {
  displayLabel: string;
  cellBg: string;
  text: string;
  border: string;
  symbol: string;
}

const LEVEL_STYLES: Record<MatrixLevel, LevelStyle> = {
  直接涉及: {
    displayLabel: '直接涉及',
    cellBg: 'bg-[#202522]/[0.06] hover:bg-[#202522]/[0.11]',
    text: 'text-[#202522] font-semibold',
    border: 'border-[#202522]/30',
    symbol: '●',
  },
  間接涉及: {
    displayLabel: '間接涉及',
    cellBg: 'bg-[#508BA2]/[0.09] hover:bg-[#508BA2]/[0.16]',
    text: 'text-[#386E84] font-medium',
    border: 'border-[#508BA2]/35',
    symbol: '◐',
  },
  未明確涉及: {
    displayLabel: '未明確涉及',
    cellBg: 'bg-[#F7F5F0] hover:bg-[#EAE6DF]/80',
    text: 'text-[#5A605C]',
    border: 'border-[#D8D2C7]',
    symbol: '○',
  },
  資料不足: {
    displayLabel: '未列入摘要',
    cellBg: 'bg-[#EAE6DF]/45 hover:bg-[#EAE6DF]/85',
    text: 'text-[#7A7E7B]',
    border: 'border-[#D8D2C7]',
    symbol: '—',
  },
};

function AnalyzedProposalCard({ proposal }: { proposal: ProposalItem }) {
  const displayCode = `提案 ${proposal.id}`;
  const directDimensions = MATRIX_DIMENSIONS.filter(
    (dim) => proposal.matrix[dim]?.level === '直接涉及',
  );
  const indirectDimensions = MATRIX_DIMENSIONS.filter(
    (dim) => proposal.matrix[dim]?.level === '間接涉及',
  );

  return (
    <article className="flex flex-col justify-between border border-[#D8D2C7] bg-[#F7F5F0] p-6 min-w-0">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A605C]">
          <span className="font-num font-semibold tracking-wide text-[#202522]">
            {displayCode}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-[#CE8351] font-medium">
            <span aria-hidden="true" className="inline-block h-2 w-2 border border-[#CE8351]" />
            民眾提案（納入矩陣分析）
          </span>
        </div>

        <h3 className="mt-3 font-editorial text-xl font-semibold leading-snug text-[#202522]">
          {proposal.title}
        </h3>

        <p className="mt-3 text-sm leading-[1.8] text-[#202522]/85">
          {proposal.background}
        </p>

        {/* Verified dimension highlights derived directly from proposals.json matrix */}
        <div className="mt-5 pt-4 border-t border-[#EAE6DF] space-y-2 text-xs">
          {directDimensions.length > 0 && (
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-[#8B8F8C] shrink-0">直接涉及面向：</span>
              <span className="font-medium text-[#202522]">
                {directDimensions.join('、')}
              </span>
            </div>
          )}
          {indirectDimensions.length > 0 && (
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-[#8B8F8C] shrink-0">間接涉及面向：</span>
              <span className="text-[#386E84] font-medium">
                {indirectDimensions.join('、')}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Live status guidance & official link */}
      <div className="mt-5 pt-4 border-t border-[#EAE6DF] flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-[#8B8F8C]">
          最新辦理進度、附議數與回應請見平台原文
        </span>
        <a
          href={proposal.url}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#508BA2] hover:text-[#202522] transition-colors py-1.5 min-h-[42px] shrink-0"
        >
          <span>查看平台原文</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}

function ExtendedReferenceProposal({ proposal }: { proposal: ProposalItem }) {
  return (
    <article className="mt-5 border border-[#D8D2C7] bg-[#EAE6DF]/40 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="min-w-0 max-w-3xl">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
          <span className="font-num font-semibold tracking-wide text-[#202522]">
            提案 {proposal.id}
          </span>
          <span aria-hidden="true" className="text-[#C8C1B4]">
            ·
          </span>
          <span className="text-[#508BA2] font-medium">延伸參考提案（職場／育嬰留停面向）</span>
        </div>
        <h3 className="mt-2 font-editorial text-lg font-semibold text-[#202522]">
          職場友善與育嬰留職停薪制度延伸觀察
        </h3>
        <p className="mt-1.5 text-[13.5px] leading-[1.75] text-[#5A605C]">
          呼應研究樣本中對工時、請假與職場支持的討論（不想生 13.3%、不敢生 9.3%），提供公共政策網路參與平台相關提案作為延伸對照；此筆提案未納入下方七大面向內容分析矩陣，完整提案訴求與即時附議進度請直接查閱平台原文。
        </p>
      </div>

      <a
        href={proposal.url}
        target="_blank"
        rel="noreferrer noopener"
        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] border border-[#202522]/30 bg-[#F7F5F0] text-xs font-medium text-[#202522] hover:border-[#202522] hover:bg-[#202522] hover:text-[#F7F5F0] transition-colors shrink-0 self-start md:self-center"
      >
        <span>前往平台檢視原文</span>
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </article>
  );
}

export function Chapter05Proposals() {
  const [selectedCell, setSelectedCell] = useState<{
    proposalId: string;
    dimension: MatrixDimension;
  } | null>(null);

  const analyzedProposals = proposalsData.proposals.filter(
    (p) => !isPendingVerification(p.title),
  );
  const extendedProposals = proposalsData.proposals.filter((p) =>
    isPendingVerification(p.title),
  );

  const activeProposal = selectedCell
    ? analyzedProposals.find((p) => p.id === selectedCell.proposalId) ?? null
    : null;
  const activeCell =
    activeProposal && selectedCell ? activeProposal.matrix[selectedCell.dimension] : null;
  const unwillingStat = selectedCell
    ? research.topicComparison.不想生.topics[selectedCell.dimension]
    : null;
  const afraidStat = selectedCell
    ? research.topicComparison.不敢生.topics[selectedCell.dimension]
    : null;

  return (
    <section
      id="chapter-05"
      className="scroll-mt-16 py-16 sm:py-24 border-b border-[#D8D2C7]"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        {/* Chapter Header */}
        <div className="max-w-3xl">
          <p className="font-num text-xs tracking-[0.16em] text-[#5A605C]">
            CHAPTER 05 · 民眾提案與需求落差
          </p>
          <h2 className="mt-3 font-editorial text-balance text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.25] text-[#202522]">
            民眾的需求，政策聽見了嗎？
          </h2>
          <p className="mt-4 text-[15px] sm:text-base leading-[1.8] text-[#202522]/80 max-w-[60ch]">
            選取公共政策網路參與平台上與生育相關之民眾提案，對照本次研究整理出的七大討論面向，檢視體制內訴求與社群樣本顧慮之間的重疊與落差。
          </p>
        </div>

        {/* Concise Distinction Callout */}
        <p className="mt-6 border-l-2 border-[#CE8351] pl-3.5 text-xs leading-relaxed text-[#5A605C]">
          註：下列均屬「民眾提案」而非已實施政策，對照矩陣為研究者內容分析，非官方政策成效評估。
        </p>

        {/* Primary Analyzed Proposals (A & B) */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          {analyzedProposals.map((proposal) => (
            <AnalyzedProposalCard key={proposal.id} proposal={proposal} />
          ))}
        </div>

        {/* Extended Reference Proposal (C) */}
        {extendedProposals.map((proposal) => (
          <ExtendedReferenceProposal key={proposal.id} proposal={proposal} />
        ))}

        {/* Interactive Policy-Need Comparison Matrix (Analyzed Proposals A & B) */}
        <div className="mt-12 border border-[#D8D2C7] bg-[#EAE6DF]/55 p-5 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pb-5 border-b border-[#D8D2C7]">
            <div>
              <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C]">
                FIGURE 06 · INTERACTIVE POLICY-NEED ALIGNMENT MATRIX
              </p>
              <h3 className="mt-1 font-editorial text-xl sm:text-2xl font-semibold text-[#202522]">
                互動式政策需求對照矩陣（提案 A、B）
              </h3>
            </div>
            <div className="font-num text-xs text-[#5A605C] shrink-0">
              資料整理基準：{proposalsData.lastChecked}
            </div>
          </div>

          {/* Matrix Level Legend */}
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#202522]">
            {(Object.keys(LEVEL_STYLES) as MatrixLevel[]).map((level) => {
              const style = LEVEL_STYLES[level];
              return (
                <span key={level} className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className={`text-xs ${style.text}`}>
                    {style.symbol}
                  </span>
                  <span>{style.displayLabel}</span>
                </span>
              );
            })}
          </div>

          {/* Mobile scroll hint */}
          <p className="mt-4 sm:hidden text-[11px] text-[#8B8F8C]">
            ← 左右滑動查看完整矩陣，點擊任一欄展開依據 →
          </p>

          {/* Responsive Matrix Table */}
          <div className="mt-2 sm:mt-5 overflow-x-auto border border-[#D8D2C7] bg-[#F7F5F0]">
            <table className="w-full border-collapse text-left min-w-[460px]">
              <thead>
                <tr className="border-b border-[#D8D2C7] bg-[#EAE6DF]/60">
                  <th className="py-3 px-4 text-xs font-semibold text-[#202522] w-[36%]">
                    討論面向（樣本提及率）
                  </th>
                  {analyzedProposals.map((proposal) => (
                    <th
                      key={proposal.id}
                      className="py-3 px-3 text-xs font-semibold text-[#202522] text-center w-[32%]"
                    >
                      <div className="font-num">提案 {proposal.id}</div>
                      <div className="mt-0.5 text-[11px] font-normal text-[#5A605C] line-clamp-1">
                        {proposal.title}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE6DF]">
                {MATRIX_DIMENSIONS.map((dimension) => {
                  const uTopic = research.topicComparison.不想生.topics[dimension];
                  const aTopic = research.topicComparison.不敢生.topics[dimension];
                  const isRowSelected = selectedCell?.dimension === dimension;

                  return (
                    <tr
                      key={dimension}
                      className={isRowSelected ? 'bg-[#EAE6DF]/25' : undefined}
                    >
                      <th
                        scope="row"
                        className="py-3 px-4 align-middle font-normal border-r border-[#EAE6DF]"
                      >
                        <div className="text-sm font-semibold text-[#202522]">{dimension}</div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-num text-[11px] text-[#5A605C]">
                          <span className="text-[#508BA2]">
                            不想生 {uTopic?.pctTotal.toFixed(1)}%
                          </span>
                          <span aria-hidden="true" className="text-[#D8D2C7]">
                            /
                          </span>
                          <span className="text-[#CE8351]">
                            不敢生 {aTopic?.pctTotal.toFixed(1)}%
                          </span>
                        </div>
                      </th>

                      {analyzedProposals.map((proposal) => {
                        const cell = proposal.matrix[dimension];
                        const level: MatrixLevel = cell?.level ?? '資料不足';
                        const style = LEVEL_STYLES[level];
                        const isSelected =
                          selectedCell?.proposalId === proposal.id &&
                          selectedCell?.dimension === dimension;

                        return (
                          <td key={proposal.id} className="p-2 text-center align-middle">
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedCell(
                                  isSelected
                                    ? null
                                    : { proposalId: proposal.id, dimension },
                                )
                              }
                              aria-pressed={isSelected}
                              className={`w-full min-h-[48px] px-2.5 py-2 border text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 focus-visible:outline-2 focus-visible:outline-[#508BA2] ${
                                style.cellBg
                              } ${
                                isSelected
                                  ? 'border-[#202522] ring-1 ring-[#202522] shadow-[0_2px_8px_rgba(32,37,34,0.08)]'
                                  : style.border
                              }`}
                            >
                              <span aria-hidden="true" className={style.text}>
                                {style.symbol}
                              </span>
                              <span className={style.text}>{style.displayLabel}</span>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Click-to-Expand Cell Inspection Panel */}
          {selectedCell && activeProposal && activeCell && unwillingStat && afraidStat ? (
            <div
              aria-live="polite"
              className="mt-5 border border-[#202522]/25 bg-[#F7F5F0] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#D8D2C7]">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-num text-xs tracking-wider text-[#5A605C]">
                    提案 {activeProposal.id} × {selectedCell.dimension}
                  </span>
                  <span aria-hidden="true" className="text-[#D8D2C7]">
                    ·
                  </span>
                  <span className={`text-sm ${LEVEL_STYLES[activeCell.level].text}`}>
                    {LEVEL_STYLES[activeCell.level].displayLabel}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={activeProposal.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-xs text-[#508BA2] hover:text-[#202522] transition-colors py-1.5 min-h-[40px] shrink-0"
                  >
                    <span>查看提案原文</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedCell(null)}
                    aria-label="收合判斷依據面板"
                    className="inline-flex items-center gap-1 text-xs text-[#5A605C] hover:text-[#202522] px-3 py-1.5 min-h-[40px] border border-[#D8D2C7] cursor-pointer"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                    <span>收合</span>
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 border border-[#EAE6DF] bg-[#EAE6DF]/40 p-4">
                  <div className="text-[11px] tracking-[0.12em] text-[#5A605C]">
                    對應樣本數據（{selectedCell.dimension}）
                  </div>
                  <div className="mt-3 space-y-3 font-num">
                    <div>
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="font-sans text-[#508BA2] font-medium">
                          不想生（n = {research.topicComparison.不想生.n}）
                        </span>
                        <span className="font-semibold text-[#202522]">
                          {unwillingStat.pctTotal.toFixed(1)}%（{unwillingStat.count} 則）
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full bg-[#D8D2C7]/60">
                        <div
                          className="h-full bg-[#508BA2]"
                          style={{ width: `${unwillingStat.pctTotal}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="font-sans text-[#CE8351] font-medium">
                          不敢生（n = {research.topicComparison.不敢生.n}）
                        </span>
                        <span className="font-semibold text-[#202522]">
                          {afraidStat.pctTotal.toFixed(1)}%（{afraidStat.count} 則）
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full bg-[#D8D2C7]/60">
                        <div
                          className="h-full bg-[#CE8351]"
                          style={{ width: `${afraidStat.pctTotal}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  {(unwillingStat.missing > 0 || afraidStat.missing > 0) && (
                    <p className="mt-3 text-[11px] text-[#5A605C]">
                      缺值：
                      {unwillingStat.missing > 0 ? `不想生 ${unwillingStat.missing} 筆` : ''}
                      {unwillingStat.missing > 0 && afraidStat.missing > 0 ? '、' : ''}
                      {afraidStat.missing > 0 ? `不敢生 ${afraidStat.missing} 筆` : ''}
                    </p>
                  )}
                </div>

                <div className="lg:col-span-7">
                  <div className="text-[11px] tracking-[0.12em] text-[#5A605C]">
                    研究者判斷依據（Basis）
                  </div>
                  <div className="mt-2 text-sm leading-[1.8] text-[#202522]">
                    <PendingField
                      value={activeCell.basis}
                      fallbackText="此面向未見於本次提案核心摘要範圍，詳細訴求內容與附議討論請點選右上方「查看提案原文」檢視平台完整頁面。"
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-4 border border-dashed border-[#C8C1B4] bg-[#F7F5F0]/75 px-4 py-3 text-xs text-[#5A605C]">
              點擊上方任一矩陣欄位，即可展開對應樣本數據與研究者判斷依據。
            </div>
          )}

          <ResearchNote
            sampleSize="2 件納入編碼提案（提案 A、B）× 7 項討論面向，另附 1 件延伸參考提案（提案 C）"
            denominator="樣本比率分母為不想生 n = 83、不敢生 n = 54"
            source="公共政策網路參與平台（join.gov.tw）公開提案與專題編碼"
            takeaways={[
              '納入編碼之提案 A、B 主要回應經濟、居住與育兒等外在條件，與「不敢生」樣本焦點較為貼近。',
              '「婚戀家庭」與「個人價值」於提案 A、B 中皆未明確涉及，顯示部分個人生活考量較少透過制度提案處理。',
            ]}
            limitations={[
              '此矩陣為研究者內容分析，非官方政策成效評估，亦不代表已實施政策。',
              '民眾提案之附議人數、辦理階段與主管機關回應屬動態資訊，均附平台原文連結供即時查閱。',
            ]}
          />
        </div>
      </div>
    </section>
  );
}
