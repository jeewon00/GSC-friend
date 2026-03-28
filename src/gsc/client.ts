import { google } from "googleapis";
import { getAuthClient } from "../auth/google.js";
import { config } from "../config/index.js";
import type { GSCReport, GSCQueryRow } from "../types/index.js";

export async function fetchGSCReport(): Promise<GSCReport> {
  const auth = await getAuthClient();
  const searchconsole = google.searchconsole({ version: "v1", auth });

  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - 7);

  const fmt = (d: Date) => d.toISOString().split("T")[0];

  const [queriesRes, pagesRes] = await Promise.all([
    searchconsole.searchanalytics.query({
      siteUrl: config.gsc.siteUrl,
      requestBody: {
        startDate: fmt(startDate),
        endDate: fmt(endDate),
        dimensions: ["query"],
        rowLimit: 20,
      },
    }),
    searchconsole.searchanalytics.query({
      siteUrl: config.gsc.siteUrl,
      requestBody: {
        startDate: fmt(startDate),
        endDate: fmt(endDate),
        dimensions: ["page"],
        rowLimit: 20,
      },
    }),
  ]);

  const queries = parseRows(queriesRes.data.rows);
  const pages = parseRows(pagesRes.data.rows);
  const summary = calculateSummary([...queries, ...pages]);

  return {
    siteUrl: config.gsc.siteUrl,
    dateRange: { start: fmt(startDate), end: fmt(endDate) },
    queries,
    pages,
    summary,
  };
}

function parseRows(rows: unknown[] | null | undefined): GSCQueryRow[] {
  if (!rows) return [];

  return rows.map((row: any) => ({
    keys: row.keys ?? [],
    clicks: Number(row.clicks) || 0,
    impressions: Number(row.impressions) || 0,
    ctr: Number(row.ctr) || 0,
    position: Number(row.position) || 0,
  }));
}

function calculateSummary(rows: GSCQueryRow[]) {
  const totalClicks = rows.reduce((sum, r) => sum + r.clicks, 0);
  const totalImpressions = rows.reduce((sum, r) => sum + r.impressions, 0);
  const averageCtr = totalImpressions > 0 ? totalClicks / totalImpressions : 0;
  const averagePosition =
    rows.length > 0 ? rows.reduce((sum, r) => sum + r.position, 0) / rows.length : 0;

  return { totalClicks, totalImpressions, averageCtr, averagePosition };
}
