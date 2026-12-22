import { CHAPTERS } from '../types/data';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function SiteFooter() {
  const reducedMotion = useReducedMotion();

  const jumpTo = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <footer className="bg-[#EAE6DF]/65 py-14 sm:py-16 text-[#202522]">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-editorial text-lg font-semibold text-[#202522]">
              不生，是不想還是不敢？
            </h2>
            <p className="mt-2.5 text-xs leading-[1.85] text-[#5A605C]">
              淡江大學大眾傳播學系「光宗耀組」課程互動式資料新聞專題。
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#5A605C]">
              本專題分析的是本次蒐集與篩選的社群留言樣本，反映樣本中的討論情況，不能直接代表所有育齡者或全體民眾。
            </p>
          </div>

          <div className="lg:col-span-7">
            <p className="font-num text-[11px] tracking-[0.14em] text-[#8B8F8C] mb-2.5">
              CHAPTERS 01–09
            </p>
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-1.5 text-xs">
              {CHAPTERS.map((chapter) => (
                <li key={chapter.id}>
                  <button
                    type="button"
                    onClick={() => jumpTo(chapter.id)}
                    className="text-left py-1 text-[#5A605C] hover:text-[#202522] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#508BA2]"
                  >
                    <span className="font-num text-[#8B8F8C] mr-1.5">{chapter.code}</span>
                    <span>{chapter.shortTitle}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-5 border-t border-[#D8D2C7] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#8B8F8C]">
          <span>製作團隊：鄭慈穎、伍紘震、黃崇衡、李致丞</span>
          <span>淡江大學大眾傳播學系「光宗耀組」</span>
        </div>
      </div>
    </footer>
  );
}
