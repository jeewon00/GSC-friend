import { google } from "googleapis";
import { getAuthClient } from "../auth/google.js";
import { config } from "../config/index.js";
import type { GSCReport, GSCRow } from "../types/index.js";

export async function fetchGSCReport(): Promise<GSCReport> {
  const auth = await getAuthClient();
  const searchconsole = google.searchconsole({ version: "v1", auth });

  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - 7);

  const fmt = (d: Date) => d.toISOString().split("T")[0];

  const query = (dimensions: string[], rowLimit: number) =>
    searchconsole.searchanalytics.query({
      siteUrl: config.gsc.siteUrl,
      requestBody: {
        startDate: fmt(startDate),
        endDate: fmt(endDate),
        dimensions,
        rowLimit,
      },
    });

  const [queriesRes, pagesRes, devicesRes, countriesRes, datesRes] = await Promise.all([
    query(["query"], 10),
    query(["page"], 10),
    query(["device"], 10),
    query(["country"], 10),
    query(["date"], 7),
  ]);

  const queries = parseRows(queriesRes.data.rows);
  const pages = parseRows(pagesRes.data.rows);
  const devices = parseRows(devicesRes.data.rows);
  const countries = parseRows(countriesRes.data.rows);
  const dates = parseRows(datesRes.data.rows);

  const summary = calculateSummary(dates);

  return {
    siteUrl: config.gsc.siteUrl,
    dateRange: { start: fmt(startDate), end: fmt(endDate) },
    queries,
    pages,
    devices,
    countries,
    dates,
    summary,
  };
}

function parseRows(rows: unknown[] | null | undefined): GSCRow[] {
  if (!rows) return [];

  return rows.map((row: any) => ({
    keys: row.keys ?? [],
    clicks: Number(row.clicks) || 0,
    impressions: Number(row.impressions) || 0,
    ctr: Number(row.ctr) || 0,
    position: Number(row.position) || 0,
  }));
}

function calculateSummary(dates: GSCRow[]) {
  const totalClicks = dates.reduce((sum, r) => sum + r.clicks, 0);
  const totalImpressions = dates.reduce((sum, r) => sum + r.impressions, 0);
  const averageCtr = totalImpressions > 0 ? totalClicks / totalImpressions : 0;
  const averagePosition =
    dates.length > 0 ? dates.reduce((sum, r) => sum + r.position, 0) / dates.length : 0;

  return { totalClicks, totalImpressions, averageCtr, averagePosition };
}
