import populationRaw from '../data/population.json';
import researchRaw from '../data/research.json';
import { PopulationData, ResearchData } from '../types/data';

const population = populationRaw as PopulationData;
const research = researchRaw as ResearchData;

const KEY_FINDINGS = [
  {
    index: '01',
    title: '新生人口十年減少近半',
    detail: `2015 至 2025 年出生數由 ${population.births[0].count.toLocaleString('en-US')} 人降至 ${population.births[population.births.length - 1].count.toLocaleString('en-US')} 人（${population.decline2015To2025Pct}%），2025 參考總生育率為 ${population.tfr2025Ref}。`,
  },
  {
    index: '02',
    title: '「不想生」與「不敢生」關切分歧',
    detail: `樣本描述性比較顯示，「不想生」（n=${research.topicComparison.不想生.n}）過半提及個人價值（${research.topicComparison.不想生.topics.個人價值.pctTotal}%）；「不敢生」（n=${research.topicComparison.不敢生.n}）集中於經濟（${research.topicComparison.不敢生.topics.經濟.pctTotal}%）與居住（${research.topicComparison.不敢生.topics.居住.pctTotal}%）。`,
  },
  {
    index: '03',
    title: '平台語境與情緒張力各有不同',
    detail: `Threads 樣本偏個人直接表態，YouTube 與 Dcard 較多宏觀評論；負向情緒比例依序為不想生（${research.sentiment.不想生.negativePct}%，含 1 筆缺值）、不敢生（${research.sentiment.不敢生.negativePct}%）與兩者並陳（${research.sentiment.兩者並陳.negativePct}%，n=${research.sentiment.兩者並陳.n}）。`,
  },
  {
    index: '04',
    title: '外部補助與內在價值的邊界',
    detail: '現行政策與多數民間提案著重經濟、居住與托育等外在條件，較難涵蓋重視生活品質與自我實現的個人選擇。',
  },
];

const EVALUATION_DIRECTIONS = [
  {
    num: '01',
    title: '經濟與生活成本可預期性',
    desc: '檢視長期稅制與津貼是否有助減輕日常支出壓力，而非僅止於一次性補助。',
  },
  {
    num: '02',
    title: '居住穩定與成家門檻',
    desc: '觀察租金補貼、社會住宅與購屋負擔對居住安全感的實際助益，回應樣本中「不敢生」的高頻顧慮。',
  },
  {
    num: '03',
    title: '托育品質與照顧後援',
    desc: '檢視公托名額、兩歲專班銜接與托育監管透明度，減緩雙薪家庭的照顧壓力。',
  },
  {
    num: '04',
    title: '職場工時與育嬰留停友善度',
    desc: '關注職場對請假、接送與彈性留停的實質接納度，並清楚區分已實施與尚未實施措施。',
  },
  {
    num: '05',
    title: '多元生育觀與選擇尊重',
    desc: '同步保障願生者的支持資源與不生者的生活尊嚴，避免以單一標準評斷個人選擇。',
  },
];

export function Chapter08Conclusion() {
  return (
    <section
      id="chapter-08"
      className="scroll-mt-16 py-16 sm:py-24 border-b border-[#D8D2C7]"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        {/* Chapter Header */}
        <div className="max-w-3xl">
          <p className="font-num text-xs tracking-[0.16em] text-[#5A605C]">
            CHAPTER 08 · 研究總結與政策評估視角
          </p>
          <h2 className="mt-3 font-editorial text-balance text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.25] text-[#202522]">
            不生，不只是一道選擇題
          </h2>
          <p className="mt-4 text-[15px] sm:text-base leading-[1.8] text-[#202522]/80 max-w-[60ch]">
            從十年人口曲線、跨平台留言到政策盤點，本章回到專題最初的提問，整理本次研究的描述性發現與五個政策檢視切面。
          </p>
        </div>

        {/* Core Descriptive Findings */}
        <div className="mt-12">
          <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C] mb-4">
            CORE DESCRIPTIVE FINDINGS · 核心研究發現
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 border-t border-[#D8D2C7]">
            {KEY_FINDINGS.map((item, idx) => (
              <article
                key={item.index}
                className={`py-7 border-b border-[#D8D2C7] ${
                  idx % 2 === 0 ? 'md:pr-8 md:border-r' : 'md:pl-8'
                }`}
              >
                <span className="font-num text-xs tracking-[0.14em] text-[#508BA2] font-semibold">
                  FINDING {item.index}
                </span>
                <h3 className="mt-2 font-editorial text-xl font-semibold leading-snug text-[#202522]">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-[1.85] text-[#5A605C]">{item.detail}</p>
              </article>
            ))}
          </div>
        </div>

        {/* Return to Core Research Question: 不生，是不想還是不敢？ */}
        <div className="mt-16 border border-[#D8D2C7] bg-[#EAE6DF]/50 p-6 sm:p-8 lg:p-10">
          <div className="max-w-3xl pb-6 border-b border-[#D8D2C7]">
            <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C]">
              RETURN TO THE CORE QUESTION · 回到專題核心提問
            </p>
            <h3 className="mt-2 font-editorial text-2xl sm:text-[28px] font-semibold text-[#202522]">
              不生，是<span className="text-[#508BA2]">不想</span>還是
              <span className="text-[#CE8351]">不敢</span>？
            </h3>
            <p className="mt-2.5 text-sm leading-[1.8] text-[#5A605C]">
              回到本次蒐集與編碼的社群留言樣本，這道問題並沒有單一答案，而是指向兩種不同性質的考量：
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {/* Perspective 1: 不想生 */}
            <article className="border-l-2 border-[#508BA2] bg-[#F7F5F0] p-5 sm:p-6">
              <p className="font-num text-xs tracking-[0.14em] text-[#508BA2] font-semibold">
                第一 · 不想生
              </p>
              <h4 className="mt-1.5 font-editorial text-xl font-semibold text-[#202522]">
                尊重多元的個人生活選擇
              </h4>
              <p className="mt-3 text-sm leading-[1.85] text-[#202522]/85">
                生育與否終究是個人的決定。在本次樣本中，「不想生」留言（
                <span className="font-num">n = {research.topicComparison.不想生.n}</span>）有{' '}
                <span className="font-num font-medium">
                  {research.topicComparison.不想生.topics.個人價值.pctTotal}%
                </span>{' '}
                提及個人價值，關注生活品質、自由時間與自我規劃。社會不應將不生直接視為消極或不負責任，也不宜預設每個人的生育意願都相同。
              </p>
            </article>

            {/* Perspective 2: 不敢生 */}
            <article className="border-l-2 border-[#CE8351] bg-[#F7F5F0] p-5 sm:p-6">
              <p className="font-num text-xs tracking-[0.14em] text-[#CE8351] font-semibold">
                第二 · 不敢生
              </p>
              <h4 className="mt-1.5 font-editorial text-xl font-semibold text-[#202522]">
                正視環境條件與現實顧慮
              </h4>
              <p className="mt-3 text-sm leading-[1.85] text-[#202522]/85">
                在「不敢生」留言（
                <span className="font-num">n = {research.topicComparison.不敢生.n}</span>）中，討論主要圍繞經濟（
                <span className="font-num">
                  {research.topicComparison.不敢生.topics.經濟.pctTotal}%
                </span>
                ）、居住（
                <span className="font-num">
                  {research.topicComparison.不敢生.topics.居住.pctTotal}%
                </span>
                ）、育兒教育（
                <span className="font-num">
                  {research.topicComparison.不敢生.topics.育兒教育.pctTotal}%
                </span>
                ）與職場壓力（
                <span className="font-num">
                  {research.topicComparison.不敢生.topics.職場.pctTotal}%
                </span>
                ）。這些討論顯示，環境與制度條件可能與部分人的生育顧慮有關；惟須謹慎辨明，社群留言僅呈現本次樣本中的討論樣貌，不能直接推論成全體民眾的想法。
              </p>
            </article>
          </div>
        </div>

        {/* Five Policy Evaluation Directions */}
        <div className="mt-16">
          <div className="max-w-2xl">
            <p className="font-num text-[11px] tracking-[0.14em] text-[#5A605C]">
              FIVE EVALUATION LENSES · 五大政策評估方向
            </p>
            <h3 className="mt-2 font-editorial text-2xl sm:text-[28px] font-semibold text-[#202522]">
              檢視少子化對策的五個切面
            </h3>
            <p className="mt-2 text-xs text-[#5A605C]">
              依本次研究樣本所呈現之顧慮整理的檢視架構，不宣稱單一政策必能逆轉生育率。
            </p>
          </div>

          <ol className="mt-8 border-t border-[#D8D2C7] divide-y divide-[#D8D2C7]">
            {EVALUATION_DIRECTIONS.map((dir) => (
              <li
                key={dir.num}
                className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
              >
                <div className="md:col-span-4 flex items-baseline gap-3">
                  <span className="font-num text-xs tracking-[0.12em] text-[#CE8351] font-semibold shrink-0">
                    {dir.num}
                  </span>
                  <h4 className="font-editorial text-lg font-semibold text-[#202522]">
                    {dir.title}
                  </h4>
                </div>
                <p className="md:col-span-8 text-sm leading-[1.85] text-[#5A605C]">
                  {dir.desc}
                </p>
              </li>
            ))}
          </ol>
        </div>

        {/* Humanist Closing Reflection */}
        <figure className="mt-20 sm:mt-24 py-14 sm:py-20 border-y border-[#202522]/25 paper-grain px-6 sm:px-12 text-center">
          <p className="font-num text-[11px] tracking-[0.2em] text-[#8B8F8C]">
            CLOSING REFLECTION
          </p>
          <blockquote className="mt-6 mx-auto max-w-3xl font-editorial text-balance text-2xl sm:text-3xl lg:text-[38px] font-medium leading-[1.6] tracking-[-0.01em] text-[#202522]">
            「少子化不只是出生人口減少的問題，更是我們是否能讓想生的人有能力生，並讓不想生的人也能自在選擇。」
          </blockquote>
          <figcaption className="mt-7 text-xs tracking-[0.14em] text-[#5A605C]">
            淡江大學大眾傳播學系「光宗耀組」 · 專題結語
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
