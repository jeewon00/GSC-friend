export interface GSCQueryRow {
  keys: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GSCReport {
  siteUrl: string;
  dateRange: { start: string; end: string };
  queries: GSCQueryRow[];
  pages: GSCQueryRow[];
  summary: {
    totalClicks: number;
    totalImpressions: number;
    averageCtr: number;
    averagePosition: number;
  };
}

export interface SEOAnalysis {
  summary: string;
  highlights: string[];
  concerns: string[];
  recommendations: string[];
}
