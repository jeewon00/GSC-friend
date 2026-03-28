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

export interface SlackBlock {
  type: string;
  [key: string]: unknown;
}
