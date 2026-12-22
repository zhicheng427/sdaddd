import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import researchRaw from '../data/research.json';
import { ResearchData } from '../types/data';

const research = researchRaw as ResearchData;

interface AccordionSection {
  id: string;
  code: string;
  title: string;
  summary: string;
}

const ACCORDION_ITEMS: AccordionSection[] = [
  {
    id: 'motivation',
    code: '01',
    title: '研究動機與四項研究問題',
    summary: '為何在出生數創新低之際，進一步區分「不想生」與「不敢生」',
  },
  {
    id: 'sampling',
    code: '02',
    title: '樣本來源與資料清洗流程',
    summary: '從 360 則跨平台原始留言篩選至 253 則有效樣本之步驟',
  },
  {
    id: 'coding',
    code: '03',
    title: '人工內容分析編碼規則',
    summary: '立場觀點、評論對象、八大討論面向複選與情緒傾向量表界定',
  },
  {
    id: 'wordcloud',
    code: '04',
    title: '文字雲斷詞與詞頻計算方法',
    summary: '出現次數與提及留言數之雙指標設計與匿名留言索引機制',
  },
  {
    id: 'sources',
    code: '05',
    title: '三則原始社群貼文來源連結',
    summary: 'YouTube、Threads、Dcard 擷取貼文之日期、排序與原始連結',
  },
  {
    id: 'limitations',
    code: '06',
    title: '研究限制清單',
    summary: '抽樣非隨機性、描述性統計邊界、小樣本與缺值透明度說明',
  },
  {
    id: 'team',
    code: '07',
    title: '研究團隊資訊',
    summary: '淡江大學大眾傳播學系「光宗耀組」專題成員',
  },
];

export function Chapter09Methodology() {
  const [openIds, setOpenIds] = useState<string[]>(['motivation', 'sampling']);

  const toggleItem = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const expandAll = () => setOpenIds(ACCORDION_ITEMS.map((item) => item.id));
  const collapseAll = () => setOpenIds([]);

  const renderAccordionContent = (id: string) => {
    switch (id) {
      case 'motivation':
        return (
          <div className="space-y-3 text-sm leading-[1.8] text-[#202522]/85">
            <p>
              台灣出生人口十年減少近半，本研究透過內容分析拆解「不想生（價值選擇）」與「不敢生（現實受限）」在社群討論中的語境差異與政策落差。
            </p>
            <ol className="space-y-1.5 list-decimal list-inside text-[#5A605C]">
              <li>2015–2025 台灣新生兒人口與總生育率的長期趨勢為何？</li>
              <li>YouTube、Threads、Dcard 的立場分布與高頻關鍵詞有何差異？</li>
              <li>「不想生」與「不敢生」在討論面向與情緒傾向上呈現哪些描述性差異？</li>
              <li>民眾提案與現行政府政策分別回應了哪些面向，又有哪些缺口？</li>
            </ol>
          </div>
        );

      case 'sampling':
        return (
          <div className="space-y-4 text-sm leading-[1.85] text-[#202522]/85">
            <p>
              本研究於 YouTube、Threads 與 Dcard 三個高互動社群場域，各擇定一則討論台灣少子化或生育意願之高回應貼文，統一於{' '}
              <span className="font-num font-medium">2026.11.05</span> 依「時間新到舊」排序各擷取{' '}
              <span className="font-num font-medium">120</span> 則留言，形成{' '}
              <span className="font-num font-medium">{research.sampleSummary.totalRaw}</span>{' '}
              則原始樣本。
            </p>
            <ul className="space-y-2 text-[#5A605C]">
              <li>
                · <strong className="text-[#202522]">有效樣本</strong>：共{' '}
                <span className="font-num text-[#202522] font-medium">
                  {research.sampleSummary.valid}
                </span>{' '}
                則（有效率 <span className="font-num">{research.sampleSummary.validPct}%</span>），包含 YouTube{' '}
                <span className="font-num">{research.platforms.YouTube.valid}</span> 則、Threads{' '}
                <span className="font-num">{research.platforms.Threads.valid}</span> 則、Dcard{' '}
                <span className="font-num">{research.platforms.Dcard.valid}</span> 則。
              </li>
              <li>
                · <strong className="text-[#202522]">無效排除</strong>：共{' '}
                <span className="font-num text-[#202522] font-medium">
                  {research.sampleSummary.invalid}
                </span>{' '}
                則（含離題閒聊、無意義字元、僅標記帳號或無法判讀生育語意之留言）。
              </li>
              <li>
                · <strong className="text-[#202522]">去識別化處理</strong>：所有展示之留言皆移除帳號名稱並改以流水編號（C001–C360）呈現，保留原始用字語境。
              </li>
            </ul>
            <p className="border-l-2 border-[#CE8351] pl-3.5 text-xs leading-[1.8] text-[#5A605C]">
              樣本推論範圍說明：本專題分析的是本次蒐集與篩選的社群留言樣本，反映樣本中的討論情況，不能直接代表所有育齡者或全體民眾。
            </p>
          </div>
        );

      case 'coding':
        return (
          <div className="space-y-4 text-sm leading-[1.85] text-[#202522]/85">
            <p>
              每則有效留言由研究團隊依統一編碼簿進行多維度人工判讀，包含以下四組核心變項：
            </p>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="border border-[#EAE6DF] bg-[#EAE6DF]/30 p-4">
                <dt className="text-xs font-semibold text-[#202522]">1. 生育立場觀點（單選）</dt>
                <dd className="mt-1.5 text-xs leading-relaxed text-[#5A605C]">
                  分為「不想生」、「不敢生」、「兩者並陳」、「支持生育」、「尚未決定」、「中立評論」、「其他」與「無法判定」共八類。
                </dd>
              </div>
              <div className="border border-[#EAE6DF] bg-[#EAE6DF]/30 p-4">
                <dt className="text-xs font-semibold text-[#202522]">2. 發言對象視角（單選）</dt>
                <dd className="mt-1.5 text-xs leading-relaxed text-[#5A605C]">
                  區分為「本人自述」、「轉述他人」、「評論他人或社會」與「無法判斷」。
                </dd>
              </div>
              <div className="border border-[#EAE6DF] bg-[#EAE6DF]/30 p-4">
                <dt className="text-xs font-semibold text-[#202522]">3. 八大討論面向（複選）</dt>
                <dd className="mt-1.5 text-xs leading-relaxed text-[#5A605C]">
                  包含「經濟」、「居住」、「育兒教育」、「職場」、「婚戀家庭」、「個人價值」、「政策制度」與「其他因素」。因屬複選，各面向百分比加總可超過 100%，缺值則獨立紀錄。
                </dd>
              </div>
              <div className="border border-[#EAE6DF] bg-[#EAE6DF]/30 p-4">
                <dt className="text-xs font-semibold text-[#202522]">4. 情緒傾向（單選）</dt>
                <dd className="mt-1.5 text-xs leading-relaxed text-[#5A605C]">
                  區分「負向」、「中性」、「正向」、「混合／無法判定」與「缺值」。其中不想生群組之 1 筆缺值（C095）於圖表與文字中完整保留並明確標註。
                </dd>
              </div>
            </dl>
          </div>
        );

      case 'wordcloud':
        return (
          <ul className="space-y-1.5 text-sm leading-[1.8] text-[#5A605C]">
            <li>
              · <strong className="text-[#202522]">16 組語料切片</strong>：253 則有效留言依平台 × 觀點切分，並經前端停用詞過濾排除副詞、代名詞與泛用動詞。
            </li>
            <li>
              · <strong className="text-[#202522]">雙指標權重</strong>：「出現次數」累計總詞頻；「提及留言數」計算不重複篇數，減少單篇長文偏誤。
            </li>
            <li>
              · <strong className="text-[#202522]">匿名留言連動</strong>：各詞彙皆對應資料集內建留言編號（commentIds），點擊即可查證原始語境。
            </li>
          </ul>
        );

      case 'sources':
        return (
          <div className="space-y-4">
            <p className="text-sm text-[#5A605C]">
              以下為本研究於三平台實際擷取留言之原始貼文來源（直接讀取自 research.json）：
            </p>
            <div className="divide-y divide-[#EAE6DF] border border-[#EAE6DF]">
              {research.sources.map((src) => (
                <div
                  key={src.貼文ID}
                  className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#EAE6DF]/20"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-num text-[#5A605C]">
                      <span className="font-semibold text-[#202522]">{src.平台}</span>
                      <span>·</span>
                      <span>{src.貼文ID}</span>
                      <span>·</span>
                      <span>發布 {src.貼文發布日期}</span>
                      <span>·</span>
                      <span>擷取 {src.擷取日期}</span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-[#202522] leading-snug">
                      {src.貼文標題或主題.replace(/\n+/g, ' ')}
                    </p>
                    <p className="mt-1 text-xs font-num text-[#8B8F8C]">
                      排序方式：{src.留言排序方式} · 原始可見 {src.原始可見留言數.toLocaleString('en-US')} 則 · 實際取得 {src.實際取得筆數} 則
                    </p>
                  </div>
                  <a
                    href={src.貼文網址}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#508BA2] hover:text-[#202522] transition-colors shrink-0 py-1.5 min-h-[42px]"
                  >
                    <span>前往原始貼文</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        );

      case 'limitations':
        return (
          <ul className="space-y-2.5 text-sm leading-[1.85] text-[#202522]/85 list-disc list-inside">
            <li>
              <strong className="font-semibold">樣本推論範圍限制</strong>：本專題分析的是本次蒐集與篩選的社群留言樣本，反映樣本中的討論情況，不能直接代表所有育齡者或全體民眾。三平台各取單一貼文之前 120 則留言，屬非隨機社群抽樣。
            </li>
            <li>
              <strong className="font-semibold">貼文提問框架效應</strong>：不同原貼文的提問方式可能影響留言焦點（例如 Threads 原文直接詢問個人條件，YouTube 與 Dcard 原文聚焦台灣人口史與社會成因）。
            </li>
            <li>
              <strong className="font-semibold">描述性統計與小樣本限制</strong>：全站數據均屬描述性統計，未進行顯著性檢定或因果推論；如「兩者並陳」僅 n = 11 屬極小樣本，交叉篩選時應審慎解讀。
            </li>
            <li>
              <strong className="font-semibold">缺值與分母透明度</strong>：情緒傾向與討論面向屬人工內容分析，網路反諷語氣存在判讀邊界；「不想生」總樣本 83 則中含 1 筆情緒缺值（C095，有效填答 82 則），圖表保留原始資料以 n = 83 為分母之數值並獨立揭露缺值。
            </li>
            <li>
              <strong className="font-semibold">政策與提案動態時效</strong>：政府補助金額、申請門檻與公共政策平台提案進度皆屬動態滾動資訊，本專題聚焦制度原則與面向對照，最新標準與進度均附官方連結供即時查閱。
            </li>
          </ul>
        );

      case 'team':
        return (
          <div className="space-y-4">
            <p className="text-sm text-[#5A605C]">
              淡江大學大眾傳播學系畢業專題製作團隊「光宗耀組」：
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {['鄭慈穎', '伍紘震', '黃崇衡', '李致丞'].map((member) => (
                <div
                  key={member}
                  className="border border-[#D8D2C7] bg-[#EAE6DF]/40 px-4 py-4 text-center"
                >
                  <div className="font-editorial text-lg font-semibold text-[#202522]">
                    {member}
                  </div>
                  <div className="mt-1 text-[11px] text-[#5A605C]">光宗耀組成員</div>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#8B8F8C]">
              所屬單位：淡江大學大眾傳播學系 · 專題名稱：《不生，是不想還是不敢？》互動式資料新聞網站
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <section
      id="chapter-09"
      className="scroll-mt-16 py-16 sm:py-24 border-b border-[#D8D2C7]"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        {/* Chapter Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="font-num text-xs tracking-[0.16em] text-[#5A605C]">
              CHAPTER 09 · 研究方法論、透明來源與製作團隊
            </p>
            <h2 className="mt-3 font-editorial text-balance text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.25] text-[#202522]">
              這份研究是如何完成的？
            </h2>
            <p className="mt-4 text-[15px] sm:text-base leading-[1.8] text-[#202522]/80 max-w-[60ch]">
              完整公開研究設計、清洗流程、編碼規則、原始來源與研究限制，點擊任一項目即可展開。
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-start md:self-end">
            <button
              type="button"
              onClick={expandAll}
              className="px-3.5 py-2 min-h-[42px] border border-[#D8D2C7] bg-[#F7F5F0] text-xs font-medium text-[#202522] hover:bg-[#EAE6DF] transition-colors cursor-pointer"
            >
              全部展開
            </button>
            <button
              type="button"
              onClick={collapseAll}
              className="px-3.5 py-2 min-h-[42px] border border-[#D8D2C7] bg-[#F7F5F0] text-xs font-medium text-[#5A605C] hover:text-[#202522] hover:bg-[#EAE6DF] transition-colors cursor-pointer"
            >
              全部收合
            </button>
          </div>
        </div>

        {/* Accessible Accordion List */}
        <div className="mt-10 border-t border-[#D8D2C7] divide-y divide-[#D8D2C7]">
          {ACCORDION_ITEMS.map((item) => {
            const isOpen = openIds.includes(item.id);
            return (
              <div key={item.id} className="bg-[#F7F5F0]">
                <h3>
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isOpen}
                    aria-controls={`accordion-panel-${item.id}`}
                    className="w-full text-left py-5 px-2 sm:px-4 min-h-[60px] flex items-center justify-between gap-4 hover:bg-[#EAE6DF]/45 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#508BA2]"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 min-w-0">
                      <span className="font-num text-xs tracking-[0.14em] text-[#508BA2] font-semibold shrink-0">
                        {item.code}
                      </span>
                      <div className="min-w-0">
                        <span className="font-editorial text-lg sm:text-xl font-semibold text-[#202522] block">
                          {item.title}
                        </span>
                        <span className="mt-0.5 text-xs text-[#5A605C] block">
                          {item.summary}
                        </span>
                      </div>
                    </div>

                    <span className="shrink-0 text-[#5A605C]">
                      {isOpen ? (
                        <ChevronUp className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-5 w-5" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                </h3>

                {isOpen && (
                  <div
                    id={`accordion-panel-${item.id}`}
                    className="pb-6 pt-2 px-2 sm:px-4 sm:pl-14"
                  >
                    {renderAccordionContent(item.id)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
