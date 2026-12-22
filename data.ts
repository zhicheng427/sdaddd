export interface BirthRecord {
  year: number;
  count: number;
}

export interface PopulationData {
  births: BirthRecord[];
  tfr2025Ref: number;
  decline2015To2025Pct: number;
  decline2024To2025Pct: number;
}

export interface PlatformResearch {
  total: number;
  valid: number;
  invalid: number;
  viewpoints: Record<string, number>;
}

export interface TopicStat {
  count: number;
  pctTotal: number;
  missing: number;
}

export interface TopicGroupComparison {
  n: number;
  topics: Record<string, TopicStat>;
}

export interface SentimentGroup {
  n: number;
  negativeCount: number;
  negativePct: number;
  missing: number;
  breakdown: Record<string, number>;
}

export interface ResearchSource {
  貼文ID: string;
  平台: 'YouTube' | 'Threads' | 'Dcard';
  貼文標題或主題: string;
  貼文網址: string;
  貼文發布日期: string;
  擷取日期: string;
  留言排序方式: string;
  原始可見留言數: number;
  實際取得筆數: number;
  選樣與限制備註: string;
  資料型態: string;
}

export interface ResearchData {
  sampleSummary: {
    totalRaw: number;
    valid: number;
    invalid: number;
    validPct: number;
  };
  platforms: {
    YouTube: PlatformResearch;
    Threads: PlatformResearch;
    Dcard: PlatformResearch;
  };
  topicComparison: {
    不想生: TopicGroupComparison;
    不敢生: TopicGroupComparison;
  };
  sentiment: {
    不想生: SentimentGroup;
    不敢生: SentimentGroup;
    兩者並陳: SentimentGroup;
  };
  sources: ResearchSource[];
}

export interface WordCloudWord {
  text: string;
  value: number;
  docCount: number;
  commentIds: string[];
}

export interface WordCloudSlice {
  sampleCount: number;
  words: WordCloudWord[];
}

export type WordCloudData = Record<string, WordCloudSlice>;

export interface AnonymousComment {
  id: string;
  platform: 'YouTube' | 'Threads' | 'Dcard';
  viewpoint: string;
  target: string;
  sentiment: string;
  text: string;
  date: string;
}

export type MatrixLevel = '直接涉及' | '間接涉及' | '未明確涉及' | '資料不足';

export interface ProposalMatrixCell {
  level: MatrixLevel;
  basis: string;
}

export interface ProposalItem {
  id: string;
  code: string;
  title: string;
  url: string;
  date: string;
  status: string;
  supporters: string;
  background: string;
  measures: string;
  govResponse: string;
  matrix: Record<string, ProposalMatrixCell>;
}

export interface ProposalsData {
  lastChecked: string;
  note: string;
  proposals: ProposalItem[];
}

export type PolicyCategoryId =
  | 'economic'
  | 'childcare'
  | 'education'
  | 'workplace'
  | 'housing'
  | 'health'
  | 'autonomy';

export interface PolicyCategory {
  id: PolicyCategoryId;
  label: string;
  statNote: string;
}

export type PolicyStatus =
  | '目前已實施'
  | '已公布但尚未實施'
  | '研議中'
  | '民眾提案';

export interface PolicyItem {
  id: string;
  category: PolicyCategoryId;
  name: string;
  status: PolicyStatus;
  target: string;
  benefit: string;
  eligibility: string;
  howToApply: string;
  agency: string;
  limits: string;
  officialUrl: string;
}

export interface QuizQuestion {
  id: number;
  topic: string;
  scenario: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  officialUrl: string;
  lastChecked: string;
}

export interface PoliciesAndQuizData {
  lastChecked: string;
  categories: PolicyCategory[];
  policies: PolicyItem[];
  quiz: QuizQuestion[];
}

export type PlatformFilter = '全部' | 'YouTube' | 'Threads' | 'Dcard';
export type ViewpointFilter = '全部' | '不想生' | '不敢生' | '兩者並陳';
export type WordMetric = 'value' | 'docCount';

export const SEMANTIC_COLORS = {
  不想生: '#508BA2',
  不敢生: '#CE8351',
  兩者並陳: '#88799B',
  中性資訊: '#A0A0A0',
} as const;

export const VIEWPOINT_COLOR_MAP: Record<string, string> = {
  不想生: '#508BA2',
  不敢生: '#CE8351',
  兩者並陳: '#88799B',
  中立評論: '#A0A0A0',
  支持生育: '#B3A695',
  尚未決定: '#C6BEB2',
  無法判定: '#D4CEC4',
  其他: '#E1DCD3',
};

export interface ChapterItem {
  id: string;
  code: string;
  shortTitle: string;
  fullTitle: string;
  part: '資料與聲音' | '政策與行動' | '結論與方法';
}

export const CHAPTERS: ChapterItem[] = [
  {
    id: 'chapter-01',
    code: 'CH 01',
    shortTitle: '專題首頁',
    fullTitle: '專題首頁：不生，是不想，還是不敢？',
    part: '資料與聲音',
  },
  {
    id: 'chapter-02',
    code: 'CH 02',
    shortTitle: '消失的新生人口',
    fullTitle: '正在消失的新生人口（2015–2025）',
    part: '資料與聲音',
  },
  {
    id: 'chapter-03',
    code: 'CH 03',
    shortTitle: '360 則網路聲音',
    fullTitle: '網路上的 360 則聲音與互動文字雲',
    part: '資料與聲音',
  },
  {
    id: 'chapter-04',
    code: 'CH 04',
    shortTitle: '不想與不敢的距離',
    fullTitle: '不想生與不敢生的距離',
    part: '資料與聲音',
  },
  {
    id: 'chapter-05',
    code: 'CH 05',
    shortTitle: '提案與需求矩陣',
    fullTitle: '民眾的需求，政策聽見了嗎？',
    part: '政策與行動',
  },
  {
    id: 'chapter-06',
    code: 'CH 06',
    shortTitle: '現行政策盤點',
    fullTitle: '政府已經做了什麼？',
    part: '政策與行動',
  },
  {
    id: 'chapter-07',
    code: 'CH 07',
    shortTitle: '政策測驗與探索',
    fullTitle: '你真的了解生育政策嗎？',
    part: '政策與行動',
  },
  {
    id: 'chapter-08',
    code: 'CH 08',
    shortTitle: '不只是一道選擇題',
    fullTitle: '不生，不只是一道選擇題',
    part: '結論與方法',
  },
  {
    id: 'chapter-09',
    code: 'CH 09',
    shortTitle: '研究方法與團隊',
    fullTitle: '這份研究是如何完成的？',
    part: '結論與方法',
  },
];
