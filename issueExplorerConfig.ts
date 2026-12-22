import { PolicyCategoryId, ResearchData } from '../types/data';

export type IssueId =
  | 'economic'
  | 'housing'
  | 'childcare'
  | 'workplace'
  | 'health'
  | 'autonomy';

export interface IssueExplorerItem {
  id: IssueId;
  label: string;
  researchTopicKey: keyof ResearchData['topicComparison']['不想生']['topics'] | null;
  policyCategories: PolicyCategoryId[];
  proposalIds: string[];
  /** Researcher-maintained manual mapping to anonymousComments.json IDs (preserved verbatim). */
  commentIds: string[];
  framingNote: string;
}

/**
 * Manual mapping configuration for Chapter 07 ("你最在意的是什麼？").
 * All issue labels, policy/proposal links, and comment IDs are preserved verbatim
 * from the original research mapping without automated reclassification.
 */
export const ISSUE_EXPLORER_CONFIG: IssueExplorerItem[] = [
  {
    id: 'economic',
    label: '經濟負擔',
    researchTopicKey: '經濟',
    policyCategories: ['economic'],
    proposalIds: ['A'],
    commentIds: ['C008', 'C139', 'C269'],
    framingNote: '樣本中「不敢生」群組最高頻面向（57.4%），討論聚焦薪資、物價與養育成本。',
  },
  {
    id: 'housing',
    label: '居住問題',
    researchTopicKey: '居住',
    policyCategories: ['housing'],
    proposalIds: ['B'],
    commentIds: ['C055', 'C280', 'C331'],
    framingNote: '樣本中「不敢生」提及率（25.9%）為「不想生」（8.4%）三倍以上。',
  },
  {
    id: 'childcare',
    label: '育兒照顧',
    researchTopicKey: '育兒教育',
    policyCategories: ['childcare', 'education', 'economic'],
    proposalIds: ['A'],
    commentIds: ['C122', 'C153', 'C181'],
    framingNote: '兩群組樣本皆約兩成提及（20.5% vs 18.5%），討論聚焦公托名額與照顧後援。',
  },
  {
    id: 'workplace',
    label: '職場壓力',
    researchTopicKey: '職場',
    policyCategories: ['workplace'],
    proposalIds: ['C'],
    commentIds: ['C131', 'C152', 'C227'],
    framingNote: '長工時、接送衝突與育嬰留停顧慮見於兩群組樣本（13.3% vs 9.3%）。',
  },
  {
    id: 'health',
    label: '醫療保障',
    researchTopicKey: null,
    policyCategories: ['health'],
    proposalIds: ['B'],
    commentIds: ['C200', 'C228', 'C236'],
    framingNote: '孕產風險、身體後遺症與產後身心壓力在部分個人自述留言中反覆出現。',
  },
  {
    id: 'autonomy',
    label: '個人選擇',
    researchTopicKey: '個人價值',
    policyCategories: ['autonomy'],
    proposalIds: [],
    commentIds: ['C014', 'C126', 'C197'],
    framingNote: '樣本中「不想生」最高比例面向（57.8%），強調自由、生活品質與多元人生。',
  },
];
