export interface GSCRow {
  keys: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GSCReport {
  siteUrl: string;
  dateRange: { start: string; end: string };
  queries: GSCRow[];
  pages: GSCRow[];
  devices: GSCRow[];
  countries: GSCRow[];
  dates: GSCRow[];
  summary: {
    totalClicks: number;
    totalImpressions: number;
    averageCtr: number;
    averagePosition: number;
  };
}

export interface MetricWithTrend {
  value: number;
  trend: "up" | "down" | "stable";
  changePercent: number;
}

export interface KeywordAnalysis {
  keyword: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  category: string;
  priority: "high" | "medium" | "low";
  insight: string;
}

export interface PageAnalysis {
  path: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  insight: string;
}

export interface Insight {
  type: "positive" | "warning" | "action";
  priority: "high" | "medium" | "low";
  title: string;
  description: string;
}

export interface SEOReportData {
  overview: {
    score: number;
    assessment: string;
    highlights: string[];
  };
  metrics: {
    clicks: MetricWithTrend;
    impressions: MetricWithTrend;
    ctr: MetricWithTrend;
    position: MetricWithTrend;
  };
  dailyTrend: Array<{
    date: string;
    clicks: number;
    impressions: number;
  }>;
  keywords: KeywordAnalysis[];
  opportunities: Array<{
    keyword: string;
    impressions: number;
    ctr: number;
    position: number;
    suggestion: string;
  }>;
  categoryBreakdown: Array<{
    category: string;
    count: number;
    totalClicks: number;
    avgPosition: number;
  }>;
  pages: PageAnalysis[];
  devices: Array<{
    device: string;
    percentage: number;
    clicks: number;
  }>;
  countries: Array<{
    country: string;
    clicks: number;
    impressions: number;
    percentage: number;
  }>;
  insights: Insight[];
  recommendations: Array<{
    priority: "high" | "medium" | "low";
    action: string;
  }>;
}
