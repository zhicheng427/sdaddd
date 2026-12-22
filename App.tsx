import { GlobalNav } from './components/GlobalNav';
import { Chapter01Hero } from './components/Chapter01Hero';
import { Chapter02Population } from './components/Chapter02Population';
import { Chapter03Voices } from './components/Chapter03Voices';
import { Chapter04Distance } from './components/Chapter04Distance';
import { Chapter05Proposals } from './components/Chapter05Proposals';
import { Chapter06Policies } from './components/Chapter06Policies';
import { Chapter07QuizAndExplorer } from './components/Chapter07QuizAndExplorer';
import { NewsGameSection } from './components/NewsGameSection';
import { Chapter08Conclusion } from './components/Chapter08Conclusion';
import { Chapter09Methodology } from './components/Chapter09Methodology';
import { SiteFooter } from './components/SiteFooter';
import { BackToTop } from './components/BackToTop';

export default function App() {
  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#202522]">
      <GlobalNav />
      <main>
        <Chapter01Hero />
        <Chapter02Population />
        <Chapter03Voices />
        <Chapter04Distance />

        {/* Editorial Transition: Chapter 04 -> Chapter 05 */}
        <aside
          aria-label="第四章至第五章視角轉換"
          className="border-b border-[#D8D2C7] bg-[#EAE6DF]/45 py-10 sm:py-12"
        >
          <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
            <div className="max-w-3xl border-l-2 border-[#508BA2] pl-5 sm:pl-6">
              <p className="font-num text-[11px] tracking-[0.16em] text-[#5A605C]">
                CHAPTER 04 → 05 · 視角轉換
              </p>
              <p className="mt-2 font-editorial text-base sm:text-lg leading-[1.85] text-[#202522]">
                前一章整理的是社群留言樣本中反覆出現的處境與情緒；接下來，我們將視角轉向公共政策與民眾提案，檢視這些討論如何與現有制度對話。
              </p>
            </div>
          </div>
        </aside>

        <Chapter05Proposals />
        <Chapter06Policies />
        <Chapter07QuizAndExplorer />
        <NewsGameSection />
        <Chapter08Conclusion />
        <Chapter09Methodology />
      </main>
      <SiteFooter />
      <BackToTop />
    </div>
  );
}
