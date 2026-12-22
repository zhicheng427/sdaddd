import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  RotateCcw,
  X,
} from 'lucide-react';
import policiesRaw from '../data/policies_and_quiz.json';
import proposalsRaw from '../data/proposals.json';
import researchRaw from '../data/research.json';
import commentsRaw from '../data/anonymousComments.json';
import {
  AnonymousComment,
  PoliciesAndQuizData,
  ProposalsData,
  ResearchData,
  VIEWPOINT_COLOR_MAP,
} from '../types/data';
import { PendingField, isPendingVerification } from './PendingField';
import { ISSUE_EXPLORER_CONFIG, IssueId } from '../config/issueExplorerConfig';

const policiesData = policiesRaw as PoliciesAndQuizData;
const proposalsData = proposalsRaw as ProposalsData;
const research = researchRaw as ResearchData;
const comments = commentsRaw as AnonymousComment[];

function ExplorerCommentItem({ comment }: { comment: AnonymousComment }) {
  const isLong = comment.text.length > 190;
  const [expanded, setExpanded] = useState(false);
  const displayText = isLong && !expanded ? `${comment.text.slice(0, 190)}⋯` : comment.text;
  const vpColor = VIEWPOINT_COLOR_MAP[comment.viewpoint] ?? '#A0A0A0';

  return (
    <article className="border-b border-[#EAE6DF] py-4 first:pt-1 last:border-b-0">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5A605C]">
        <span className="font-num font-semibold text-[#202522]">{comment.id}</span>
        <span aria-hidden="true" className="text-[#D8D2C7]">
          ·
        </span>
        <span className="font-num">{comment.platform}</span>
        <span aria-hidden="true" className="text-[#D8D2C7]">
          ·
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium text-[#202522]">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2"
            style={{ backgroundColor: vpColor }}
          />
          {comment.viewpoint}
        </span>
        <span aria-hidden="true" className="text-[#D8D2C7]">
          ·
        </span>
        <span>情緒：{comment.sentiment}</span>
      </div>
      <p className="mt-2 whitespace-pre-line text-[13.5px] leading-[1.8] text-[#202522]/90">
        {displayText}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#508BA2] hover:text-[#202522] transition-colors py-1.5 min-h-[40px] cursor-pointer"
        >
          <span>{expanded ? '收合全文' : '展開完整留言'}</span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      )}
    </article>
  );
}

export function Chapter07QuizAndExplorer() {
  const quizQuestions = policiesData.quiz;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showSummary, setShowSummary] = useState(false);

  const [selectedIssueId, setSelectedIssueId] = useState<IssueId>('economic');

  const commentMap = useMemo(() => {
    const map = new Map<string, AnonymousComment>();
    comments.forEach((c) => map.set(c.id, c));
    return map;
  }, []);

  const currentQuestion = quizQuestions[currentIndex];
  const selectedOption =
    currentQuestion !== undefined ? answers[currentQuestion.id] : undefined;
  const isAnswered = selectedOption !== undefined;
  const isCorrect =
    isAnswered && currentQuestion && selectedOption === currentQuestion.answerIndex;

  const correctCount = useMemo(() => {
    return quizQuestions.reduce((sum, q) => {
      return sum + (answers[q.id] === q.answerIndex ? 1 : 0);
    }, 0);
  }, [answers, quizQuestions]);

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion || isAnswered) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  const handleNextQuestion = () => {
    if (currentIndex < quizQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setShowSummary(true);
    }
  };

  const handleRestartQuiz = () => {
    setAnswers({});
    setCurrentIndex(0);
    setShowSummary(false);
  };

  // Explorer derived data
  const activeIssue =
    ISSUE_EXPLORER_CONFIG.find((issue) => issue.id === selectedIssueId) ??
    ISSUE_EXPLORER_CONFIG[0];

  const activeIssueComments = useMemo(() => {
    return activeIssue.commentIds
      .map((id) => commentMap.get(id))
      .filter((c): c is AnonymousComment => c !== undefined);
  }, [activeIssue, commentMap]);

  const activeIssuePolicies = useMemo(() => {
    return policiesData.policies.filter((p) =>
      activeIssue.policyCategories.includes(p.category),
    );
  }, [activeIssue]);

  const activeIssueProposals = useMemo(() => {
    return proposalsData.proposals.filter((p) => activeIssue.proposalIds.includes(p.id));
  }, [activeIssue]);

  const activeCategoryNote = useMemo(() => {
    const primaryCatId = activeIssue.policyCategories[0];
    return policiesData.categories.find((c) => c.id === primaryCatId)?.statNote ?? '';
  }, [activeIssue]);

  const unwillingStat = activeIssue.researchTopicKey
    ? research.topicComparison.不想生.topics[activeIssue.researchTopicKey]
    : null;
  const afraidStat = activeIssue.researchTopicKey
    ? research.topicComparison.不敢生.topics[activeIssue.researchTopicKey]
    : null;

  return (
    <section
      id="chapter-07"
      className="scroll-mt-16 py-16 sm:py-24 border-b border-[#D8D2C7]"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        {/* Chapter Header */}
        <div className="max-w-3xl">
          <p className="font-num text-xs tracking-[0.16em] text-[#5A605C]">
            CHAPTER 07 · 互動政策理解與個人議題探索
          </p>
          <h2 className="mt-3 font-editorial text-balance text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.25] text-[#202522]">
            你真的了解生育政策嗎？
          </h2>
          <p className="mt-4 text-[15px] sm:text-base leading-[1.8] text-[#202522]/80 max-w-[60ch]">
            盤點完現行措施後，先用六道情境題釐清常見政策誤解，再依你關注的議題，同步對照研究樣本數據、匿名留言與既有資源。
          </p>
        </div>

        {/* ============================================================
            PART A: Interactive Policy Knowledge Quiz (One Question at a Time)
           ============================================================ */}
        <div className="mt-10 border border-[#D8D2C7] bg-[#EAE6DF]/55 p-5 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-5 border-b border-[#D8D2C7]">
            <div>
              <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C]">
                INTERACTIVE POLICY QUIZ · 政策小測驗
              </p>
              <h3 className="mt-1 font-editorial text-xl sm:text-2xl font-semibold text-[#202522]">
                六題釐清台灣生育政策常見迷思
              </h3>
            </div>
            <span className="font-num text-xs text-[#5A605C]">
              {showSummary
                ? `已完成全部 ${quizQuestions.length} 題`
                : `第 ${currentIndex + 1} / ${quizQuestions.length} 題`}
            </span>
          </div>

          {/* Progress hairline */}
          <div className="mt-4 h-1 w-full bg-[#D8D2C7]/70 overflow-hidden">
            <div
              className="h-full bg-[#202522] transition-all duration-200"
              style={{
                width: `${
                  showSummary
                    ? 100
                    : ((currentIndex + (isAnswered ? 1 : 0)) / quizQuestions.length) * 100
                }%`,
              }}
            />
          </div>

          {!showSummary && currentQuestion ? (
            <div className="mt-6 bg-[#F7F5F0] border border-[#D8D2C7] p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A605C]">
                <span className="font-medium text-[#508BA2]">
                  主題：{currentQuestion.topic}
                </span>
                <span className="font-num text-[#8B8F8C]">
                  查核日期：{currentQuestion.lastChecked}
                </span>
              </div>

              {/* Scenario box */}
              <p className="mt-4 border-y border-[#EAE6DF] py-3.5 text-sm leading-[1.8] text-[#5A605C]">
                <strong className="font-medium text-[#202522]">情境：</strong>
                {currentQuestion.scenario}
              </p>

              {/* Question */}
              <h4 className="mt-5 font-editorial text-lg sm:text-xl font-semibold leading-snug text-[#202522]">
                {currentQuestion.question}
              </h4>

              {/* Options */}
              <div className="mt-5 space-y-2.5" role="radiogroup" aria-label={currentQuestion.question}>
                {currentQuestion.options.map((option, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  const isThisSelected = selectedOption === idx;
                  const isThisAnswer = idx === currentQuestion.answerIndex;

                  let buttonClasses =
                    'border-[#D8D2C7] bg-[#F7F5F0] text-[#202522] hover:border-[#202522] hover:bg-[#EAE6DF]/45';
                  if (isAnswered) {
                    if (isThisAnswer) {
                      buttonClasses = 'border-[#508BA2] bg-[#508BA2]/12 text-[#202522]';
                    } else if (isThisSelected) {
                      buttonClasses = 'border-[#CE8351] bg-[#CE8351]/12 text-[#202522]';
                    } else {
                      buttonClasses = 'border-[#EAE6DF] bg-[#F7F5F0] text-[#8B8F8C]';
                    }
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full text-left px-4 py-3.5 min-h-[50px] border text-sm leading-relaxed flex items-start justify-between gap-3 transition-colors focus-visible:outline-2 focus-visible:outline-[#508BA2] ${
                        isAnswered ? 'cursor-default' : 'cursor-pointer'
                      } ${buttonClasses}`}
                    >
                      <span className="flex items-start gap-3">
                        <span className="font-num font-semibold text-xs mt-0.5 text-[#5A605C] shrink-0">
                          {letter}.
                        </span>
                        <span>{option}</span>
                      </span>
                      {isAnswered && isThisAnswer && (
                        <Check
                          className="h-4 w-4 text-[#508BA2] shrink-0 mt-0.5"
                          aria-label="正確選項"
                        />
                      )}
                      {isAnswered && isThisSelected && !isThisAnswer && (
                        <X
                          className="h-4 w-4 text-[#CE8351] shrink-0 mt-0.5"
                          aria-label="你選擇的選項"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Immediate Friendly Explanation */}
              {isAnswered && (
                <div
                  aria-live="polite"
                  className="mt-6 border border-[#D8D2C7] bg-[#EAE6DF]/50 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-sm font-semibold ${
                        isCorrect ? 'text-[#386E84]' : 'text-[#B56C3C]'
                      }`}
                    >
                      {isCorrect
                        ? '答對了，符合現行政策規定。'
                        : `這題的正確說明為選項 ${String.fromCharCode(
                            65 + currentQuestion.answerIndex,
                          )}。`}
                    </span>
                    <a
                      href={currentQuestion.officialUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#508BA2] hover:text-[#202522] transition-colors"
                    >
                      <span>查看官方參考網站</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                  <p className="mt-2.5 text-sm leading-[1.85] text-[#202522]/90">
                    {currentQuestion.explanation}
                  </p>

                  <div className="mt-5 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] border border-[#202522] bg-[#202522] text-[#F7F5F0] text-xs sm:text-sm font-medium hover:bg-[#F7F5F0] hover:text-[#202522] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#508BA2]"
                    >
                      <span>
                        {currentIndex < quizQuestions.length - 1
                          ? '前往下一題'
                          : '查看測驗結果'}
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Final Quiz Summary View */
            <div className="mt-6 bg-[#F7F5F0] border border-[#D8D2C7] p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#D8D2C7]">
                <div>
                  <p className="font-num text-xs tracking-[0.14em] text-[#5A605C]">
                    QUIZ SUMMARY
                  </p>
                  <h4 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold text-[#202522]">
                    你完成了全部{' '}
                    <span className="font-num">{quizQuestions.length}</span> 題，答對{' '}
                    <span className="font-num text-[#508BA2]">{correctCount}</span> 題
                  </h4>
                  <p className="mt-2 text-sm text-[#5A605C] max-w-2xl leading-relaxed">
                    生育政策往往分散於不同部會與地方政府，透過快速釐清規則與狀態，有助於在討論公共議題時回到事實脈絡。
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleRestartQuiz}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] border border-[#202522] bg-[#F7F5F0] text-[#202522] text-xs sm:text-sm font-medium hover:bg-[#202522] hover:text-[#F7F5F0] transition-colors self-start sm:self-auto shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#508BA2]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>重新測驗</span>
                </button>
              </div>

              {/* Recap of all quiz questions */}
              <div className="mt-6 divide-y divide-[#EAE6DF]">
                {quizQuestions.map((q, idx) => {
                  const userChoice = answers[q.id];
                  const gotRight = userChoice === q.answerIndex;
                  return (
                    <div key={q.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-num font-semibold text-[#202522]">
                          Q{idx + 1} · {q.topic}
                        </span>
                        <span className={gotRight ? 'text-[#386E84] font-medium' : 'text-[#B56C3C] font-medium'}>
                          {gotRight ? '答對' : '已檢視解析'}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-[#202522]/85 leading-relaxed">
                        {q.explanation}
                      </p>
                      <a
                        href={q.officialUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="mt-1.5 inline-flex items-center gap-1 text-xs text-[#508BA2] hover:text-[#202522] transition-colors"
                      >
                        <span>官方資訊連結</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mandatory Non-Collection & Non-Scale Ethical Disclaimer */}
          <p className="mt-4 text-xs leading-relaxed text-[#5A605C]">
            註：本測驗不收集個人資料，不做「適不適合生小孩」判斷，亦非經過驗證之專業量表。
          </p>
        </div>

        {/* ============================================================
            PART B: "What Matters Most to You?" Policy Resource Explorer
           ============================================================ */}
        <div className="mt-14 border border-[#D8D2C7] bg-[#EAE6DF]/55 p-5 sm:p-8">
          <div className="pb-5 border-b border-[#D8D2C7]">
            <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C]">
              INTERACTIVE RESOURCE EXPLORER · 議題連動檢索
            </p>
            <h3 className="mt-1 font-editorial text-xl sm:text-2xl font-semibold text-[#202522]">
              你最在意的是什麼？
            </h3>
            <p className="mt-1 text-xs text-[#5A605C]">
              點選任一議題，同步查看研究樣本比例、匿名留言與對應政策資源。
            </p>
          </div>

          {/* 6 Clickable Issue Buttons */}
          <div
            role="tablist"
            aria-label="你最在意的生育議題"
            className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2"
          >
            {ISSUE_EXPLORER_CONFIG.map((issue) => {
              const isSelected = issue.id === selectedIssueId;
              return (
                <button
                  key={issue.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedIssueId(issue.id)}
                  className={`px-3 py-3 min-h-[48px] text-xs sm:text-sm font-medium border text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#508BA2] ${
                    isSelected
                      ? 'border-[#202522] bg-[#202522] text-[#F7F5F0]'
                      : 'border-[#D8D2C7] bg-[#F7F5F0] text-[#202522] hover:border-[#202522]/50 hover:bg-[#EAE6DF]/60'
                  }`}
                >
                  {issue.label}
                </button>
              );
            })}
          </div>

          {/* Linked 3-Block Result View */}
          <div
            aria-live="polite"
            className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            {/* Column 1: Research Data + Related Policies */}
            <div className="lg:col-span-5 min-w-0 space-y-6">
              {/* Linked Research Stats */}
              <div className="border border-[#D8D2C7] bg-[#F7F5F0] p-5">
                <div className="text-[11px] tracking-[0.12em] text-[#8B8F8C]">
                  研究樣本對照 · {activeIssue.label}
                </div>
                <p className="mt-2 text-xs leading-[1.8] text-[#202522]/85">
                  {activeIssue.framingNote}
                </p>

                {unwillingStat && afraidStat ? (
                  <div className="mt-4 pt-4 border-t border-[#EAE6DF] space-y-3 font-num">
                    <div>
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="font-sans text-[#508BA2] font-medium">
                          不想生（n = {research.topicComparison.不想生.n}）
                        </span>
                        <span className="font-semibold text-[#202522]">
                          {unwillingStat.pctTotal.toFixed(1)}%（{unwillingStat.count} 則）
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full bg-[#EAE6DF]">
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
                      <div className="mt-1 h-1.5 w-full bg-[#EAE6DF]">
                        <div
                          className="h-full bg-[#CE8351]"
                          style={{ width: `${afraidStat.pctTotal}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 pt-4 border-t border-[#EAE6DF] text-xs text-[#5A605C]">
                    <span className="font-medium text-[#202522]">分類脈絡：</span>
                    {activeCategoryNote || '孕產與兒童健康照護'}
                    （於八大面向編碼中未獨立分項計數，主要散見於「其他因素」與個人身心自述留言）
                  </div>
                )}
              </div>

              {/* Linked Policies & Proposals */}
              <div className="border border-[#D8D2C7] bg-[#F7F5F0] p-5">
                <div className="text-[11px] tracking-[0.12em] text-[#8B8F8C]">
                  相關政策資源與公民提案
                </div>

                <div className="mt-3 space-y-3">
                  {activeIssuePolicies.length > 0 ? (
                    activeIssuePolicies.map((policy) => (
                      <div
                        key={policy.id}
                        className="border border-[#EAE6DF] bg-[#EAE6DF]/30 p-3.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-[#202522]">
                            {policy.name}
                          </span>
                          <span className="text-[11px] font-medium text-[#202522]">
                            ● {policy.status}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[#5A605C] leading-relaxed">
                          {policy.target}
                        </p>
                        <div className="mt-1.5 text-[#5A605C] leading-relaxed">
                          <span>補助標準：</span>
                          <PendingField
                            value={policy.benefit}
                            className="text-[#5A605C]"
                            fallbackText="依主管機關當年度最新公告為準，請透過官方連結查詢。"
                          />
                        </div>
                        <div className="mt-2.5 flex items-center justify-between">
                          <span className="text-[#8B8F8C]">{policy.agency}</span>
                          <a
                            href={policy.officialUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex items-center gap-1 text-[#508BA2] hover:text-[#202522] font-medium py-1 min-h-[36px]"
                          >
                            <span>官方連結</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    ))
                  ) : activeIssue.id === 'autonomy' ? (
                    <p className="text-xs leading-relaxed text-[#5A605C]">
                      「個人選擇與生育自主」核心關乎多元人生規劃與文化氛圍，目前無對應之單一現金補助措施。
                    </p>
                  ) : (
                    <div className="border border-[#EAE6DF] bg-[#EAE6DF]/30 p-3.5 text-xs">
                      <div className="font-semibold text-[#202522]">
                        孕產照護與兒童預防保健資源
                      </div>
                      <p className="mt-1.5 text-[#5A605C] leading-relaxed">
                        涵蓋公費產檢、產後身心照護及兒童預防保健等措施，最新補助項目與適用資格請至主管機關官方網站查詢。
                      </p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <span className="text-[#8B8F8C]">衛生福利部</span>
                        <a
                          href="https://www.mohw.gov.tw/"
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 text-[#508BA2] hover:text-[#202522] font-medium py-1 min-h-[36px]"
                        >
                          <span>官方連結</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  )}

                  {activeIssueProposals.map((proposal) => {
                    const isExtendedRef = isPendingVerification(proposal.title);
                    return (
                      <div
                        key={proposal.id}
                        className="border border-dashed border-[#CE8351]/55 bg-[#F7F5F0] p-3.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-[#202522]">
                            提案 {proposal.id}：
                            {isExtendedRef
                              ? '職場友善與育嬰留職停薪制度延伸觀察'
                              : proposal.title}
                          </span>
                          <span className="text-[11px] font-medium text-[#B56C3C]">
                            {isExtendedRef ? '延伸參考提案' : '民眾提案'}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[#5A605C] leading-relaxed">
                          {isExtendedRef
                            ? '呼應職場工時與育嬰留停相關討論，完整提案內容與即時附議進度請見平台原文。'
                            : proposal.background}
                        </p>
                        <div className="mt-2 flex justify-end">
                          <a
                            href={proposal.url}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex items-center gap-1 text-[#508BA2] hover:text-[#202522] font-medium py-1 min-h-[36px]"
                          >
                            <span>公共政策平台原文</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Column 2: Linked Verbatim Anonymous Representative Comments */}
            <div className="lg:col-span-7 min-w-0 border border-[#D8D2C7] bg-[#F7F5F0] p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#D8D2C7]">
                <div className="text-[11px] tracking-[0.12em] text-[#8B8F8C]">
                  匿名代表觀點節錄（來自 anonymousComments.json）
                </div>
                <span className="font-num text-[11px] text-[#8B8F8C]">
                  共 {activeIssueComments.length} 則代表留言
                </span>
              </div>

              <div className="mt-2">
                {activeIssueComments.map((comment) => (
                  <ExplorerCommentItem key={comment.id} comment={comment} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
