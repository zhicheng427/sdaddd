import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import {
  AnonymousComment,
  PlatformFilter,
  VIEWPOINT_COLOR_MAP,
  ViewpointFilter,
  WordCloudWord,
} from '../types/data';

interface CommentDrawerProps {
  word: WordCloudWord | null;
  comments: AnonymousComment[];
  platformFilter: PlatformFilter;
  viewpointFilter: ViewpointFilter;
  onClose: () => void;
}

function HighlightedText({ text, keyword }: { text: string; keyword: string }) {
  if (!keyword) return <>{text}</>;
  const parts = text.split(keyword);
  if (parts.length <= 1) return <>{text}</>;

  return (
    <>
      {parts.map((part, idx) => (
        <span key={idx}>
          {part}
          {idx < parts.length - 1 && (
            <mark className="bg-[#CE8351]/22 text-[#202522] px-0.5 font-medium">
              {keyword}
            </mark>
          )}
        </span>
      ))}
    </>
  );
}

function CommentCard({
  comment,
  keyword,
}: {
  comment: AnonymousComment;
  keyword: string;
}) {
  const isLong = comment.text.length > 260;
  const [expanded, setExpanded] = useState(false);

  const visibleText = isLong && !expanded ? `${comment.text.slice(0, 260)}⋯` : comment.text;
  const viewpointColor = VIEWPOINT_COLOR_MAP[comment.viewpoint] ?? '#A0A0A0';

  return (
    <article className="border-b border-[#D8D2C7] py-5 first:pt-2 last:border-b-0">
      {/* Unboxed editorial metadata line */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5A605C]">
        <span className="font-num font-medium text-[#202522]">{comment.id}</span>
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
            className="inline-block h-2 w-2 shrink-0"
            style={{ backgroundColor: viewpointColor }}
          />
          {comment.viewpoint}
        </span>
        <span aria-hidden="true" className="text-[#D8D2C7]">
          ·
        </span>
        <span>{comment.target}</span>
        <span aria-hidden="true" className="text-[#D8D2C7]">
          ·
        </span>
        <span>情緒：{comment.sentiment}</span>
      </div>

      {/* Verbatim comment body */}
      <p className="mt-3 whitespace-pre-line text-[14.5px] leading-[1.85] text-[#202522]/90">
        <HighlightedText text={visibleText} keyword={keyword} />
      </p>

      <div className="mt-3 flex items-center justify-between gap-4">
        <span className="font-num text-[11px] text-[#8B8F8C]">
          原始日期／時間：{comment.date}
        </span>

        {isLong && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#508BA2] hover:text-[#202522] transition-colors py-1 min-h-[32px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#508BA2]"
          >
            <span>{expanded ? '收合長文' : '展開完整留言'}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    </article>
  );
}

export function CommentDrawer({
  word,
  comments,
  platformFilter,
  viewpointFilter,
  onClose,
}: CommentDrawerProps) {
  const isOpen = word !== null;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!word) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end items-end md:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-labelledby="comment-drawer-title"
    >
      {/* Backdrop scrim */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-[#202522]/35 backdrop-blur-[1px] transition-opacity"
      />

      {/* Drawer panel: Mobile bottom sheet / Desktop right slide-over */}
      <div className="relative z-10 flex flex-col w-full md:w-[500px] lg:w-[540px] max-h-[85svh] md:max-h-none md:h-full bg-[#F7F5F0] border-t md:border-t-0 md:border-l border-[#202522]/20 shadow-[0_-12px_36px_rgba(32,37,34,0.12)] md:shadow-[-12px_0_36px_rgba(32,37,34,0.12)]">
        {/* Mobile drag cue */}
        <div className="flex justify-center pt-2.5 pb-1 md:hidden" aria-hidden="true">
          <div className="h-1 w-10 bg-[#C8C1B4]" />
        </div>

        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#D8D2C7] px-5 sm:px-7 py-4 sm:py-5 bg-[#EAE6DF]/60">
          <div className="min-w-0">
            <p className="text-[11px] tracking-[0.14em] text-[#5A605C]">
              匿名代表留言 · {platformFilter} / {viewpointFilter}
            </p>
            <h4
              id="comment-drawer-title"
              className="mt-1 font-editorial text-2xl sm:text-[28px] font-semibold text-[#202522] leading-tight"
            >
              「{word.text}」
            </h4>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5A605C] font-num">
              <span>出現 {word.value} 次</span>
              <span aria-hidden="true" className="text-[#C8C1B4]">
                ·
              </span>
              <span>提及 {word.docCount} 則留言</span>
              <span aria-hidden="true" className="text-[#C8C1B4]">
                ·
              </span>
              <span>收錄代表留言 {comments.length} 則</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉匿名留言抽屜"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#D8D2C7] bg-[#F7F5F0] text-[#202522] hover:bg-[#202522] hover:text-[#F7F5F0] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#508BA2]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Comments Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-4">
          {comments.length === 0 ? (
            <p className="py-12 text-center text-sm text-[#8B8F8C]">
              此關鍵字目前無對應匿名留言紀錄。
            </p>
          ) : (
            <div>
              {comments.map((comment) => (
                <CommentCard key={comment.id} comment={comment} keyword={word.text} />
              ))}
            </div>
          )}
        </div>

        {/* Drawer Footer Notice */}
        <div className="border-t border-[#D8D2C7] bg-[#EAE6DF]/45 px-5 sm:px-7 py-3 text-[12px] text-[#5A605C]">
          以上為去識別化之公開網路留言原文節錄，僅供語境參考，不代表全體網友立場。
        </div>
      </div>
    </div>
  );
}
