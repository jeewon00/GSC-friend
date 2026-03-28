import { config } from "../config/index.js";
import type { GSCReport, SEOAnalysis } from "../types/index.js";

export async function sendSlackReport(
  report: GSCReport,
  analysis: SEOAnalysis
): Promise<void> {
  const blocks = buildSlackBlocks(report, analysis);

  const response = await fetch(config.slack.webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ blocks }),
  });

  if (!response.ok) {
    throw new Error(`Slack 웹훅 전송 실패: ${response.status} ${response.statusText}`);
  }

  console.log("[Slack] 리포트가 전송되었습니다");
}

function buildSlackBlocks(report: GSCReport, analysis: SEOAnalysis) {
  const { dateRange, summary } = report;

  return [
    {
      type: "header",
      text: {
        type: "plain_text",
        text: `GSC 일일 SEO 리포트`,
      },
    },
    {
      type: "context",
      elements: [
        {
          type: "mrkdwn",
          text: `${report.siteUrl} | ${dateRange.start} ~ ${dateRange.end}`,
        },
      ],
    },
    { type: "divider" },
    {
      type: "section",
      fields: [
        { type: "mrkdwn", text: `*총 클릭수*\n${summary.totalClicks.toLocaleString()}` },
        {
          type: "mrkdwn",
          text: `*총 노출수*\n${summary.totalImpressions.toLocaleString()}`,
        },
        {
          type: "mrkdwn",
          text: `*평균 CTR*\n${(summary.averageCtr * 100).toFixed(2)}%`,
        },
        {
          type: "mrkdwn",
          text: `*평균 게재순위*\n${summary.averagePosition.toFixed(1)}`,
        },
      ],
    },
    { type: "divider" },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*AI 분석 요약*\n${analysis.summary}`,
      },
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*주요 성과*\n${analysis.highlights.map((h) => `• ${h}`).join("\n")}`,
      },
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*주의 사항*\n${analysis.concerns.map((c) => `• ${c}`).join("\n")}`,
      },
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*개선 제안*\n${analysis.recommendations.map((r) => `• ${r}`).join("\n")}`,
      },
    },
    { type: "divider" },
    {
      type: "context",
      elements: [
        {
          type: "mrkdwn",
          text: `Powered by GSC-friend | Analyzed by DeepSeek`,
        },
      ],
    },
  ];
}
