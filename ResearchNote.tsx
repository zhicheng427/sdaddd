interface ResearchNoteProps {
  sampleSize: string;
  denominator: string;
  source: string;
  takeaways?: string[];
  limitations: string[];
}

export function ResearchNote({
  sampleSize,
  denominator,
  source,
  takeaways,
  limitations,
}: ResearchNoteProps) {
  return (
    <aside
      aria-label="數據解讀與研究限制"
      className="mt-6 border-t border-[#D8D2C7] pt-4 text-[13px] leading-relaxed text-[#5A605C]"
    >
      {/* 2-Column Concise Bullet Strip: Key Takeaways + Methodological Limitations */}
      <div
        className={`grid grid-cols-1 ${
          takeaways && takeaways.length > 0 ? 'md:grid-cols-2' : ''
        } gap-x-8 gap-y-4 pb-4 border-b border-[#D8D2C7]/75`}
      >
        {takeaways && takeaways.length > 0 && (
          <div>
            <h4 className="text-[11px] tracking-[0.14em] text-[#202522] font-semibold mb-1.5">
              數據解讀
            </h4>
            <ul className="space-y-1 text-[#202522]/85">
              {takeaways.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <span aria-hidden="true" className="text-[#508BA2] mt-[1px]">
                    ·
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <h4 className="text-[11px] tracking-[0.14em] text-[#8B8F8C] font-semibold mb-1.5">
            研究限制
          </h4>
          <ul className="space-y-1 text-[#5A605C]">
            {limitations.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <span aria-hidden="true" className="text-[#A0A0A0] mt-[1px]">
                  ·
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Compact 1-Line Source & Sample Metadata */}
      <dl className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-1.5 text-xs text-[#5A605C]">
        <div className="flex items-baseline gap-1.5">
          <dt className="text-[#8B8F8C]">樣本數：</dt>
          <dd className="font-num text-[#202522]/85">{sampleSize}</dd>
        </div>
        <div className="flex items-baseline gap-1.5">
          <dt className="text-[#8B8F8C]">統計分母：</dt>
          <dd className="text-[#202522]/85">{denominator}</dd>
        </div>
        <div className="flex items-baseline gap-1.5">
          <dt className="text-[#8B8F8C]">資料來源：</dt>
          <dd className="text-[#202522]/85">{source}</dd>
        </div>
      </dl>
    </aside>
  );
}
