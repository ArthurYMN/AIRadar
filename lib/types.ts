export type NewsAudience = '研发' | '产品' | '通用';
export type NewsCategory = '模型发布' | '产品动态' | 'Agent' | '开源生态' | '资本市场' | '政策与研究';
export type ModelRegion = '国产' | '国际';

export interface SourceLink {
  label: string;
  href: string;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  link: string;
  source: string;
  publishedAt: string;
  dateKey: string;
  hourKey: string;
  category: NewsCategory;
  audience: NewsAudience[];
  tags: string[];
}

export interface NewsCollection {
  featured: NewsItem[];
  timeline: NewsItem[];
  stats: {
    total24h: number;
    total7d: number;
    sources: number;
  };
}

export interface ModelEntry {
  id: string;
  rank?: number;
  name: string;
  provider: string;
  providerSlug: string;
  region: ModelRegion;
  usageTokens?: number;
  usageTokensLabel: string;
  wowTrend?: number;
  intelligenceIndex?: number;
  codingIndex?: number;
  agenticIndex?: number;
  responseTime?: number;
  price?: number;
  contextLength?: number;
  openSource: boolean;
  multimodal: boolean;
  reasoning: boolean;
  tags: string[];
  detailHref?: string;
  benchmarkHref?: string;
  officialHref?: string;
  sourceLinks: SourceLink[];
  note?: string;
}

export interface ModelsCollection {
  entries: ModelEntry[];
  spotlight: {
    domestic: ModelEntry[];
    global: ModelEntry[];
  };
  stats: {
    total: number;
    domestic: number;
    international: number;
    openSource: number;
    multimodal: number;
  };
}

export interface ResourceCard {
  name: string;
  subtitle?: string;
  description: string;
  href: string;
  tags: string[];
  metric?: string;
}

export interface AgentCollection {
  headlines: NewsItem[];
  frameworks: ResourceCard[];
  applications: ResourceCard[];
}

export interface CodingCollection {
  tools: ResourceCard[];
  skills: ResourceCard[];
}

export interface OpenSourceCollection {
  repos: ResourceCard[];
  hubs: ResourceCard[];
  headlines: NewsItem[];
}

export interface DashboardData {
  generatedAt: string;
  heroStats: Array<{
    label: string;
    value: string;
    detail: string;
  }>;
  news: NewsCollection;
  models: ModelsCollection;
  agent: AgentCollection;
  coding: CodingCollection;
  openSource: OpenSourceCollection;
  sources: SourceLink[];
}
