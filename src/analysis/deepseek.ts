import OpenAI from "openai";
import { config } from "../config/index.js";
import type { GSCReport, SEOAnalysis } from "../types/index.js";

const openai = new OpenAI({
  apiKey: config.deepseek.apiKey,
  baseURL: "https://api.deepseek.com",
});

export async function analyzeReport(report: GSCReport): Promise<SEOAnalysis> {
  const prompt = buildPrompt(report);

  const response = await openai.chat.completions.create({
    model: config.deepseek.model,
    messages: [
      {
        role: "system",
        content: `You are an SEO analyst. Analyze the Google Search Console data and provide actionable insights in Korean.
Return your response as JSON with this structure:
{
  "summary": "전반적인 SEO 현황 요약 (2-3문장)",
  "highlights": ["긍정적인 포인트들"],
  "concerns": ["주의가 필요한 사항들"],
  "recommendations": ["구체적인 개선 제안들"]
}`,
      },
      { role: "user", content: prompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.3,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("DeepSeek에서 빈 응답이 반환되었습니다");
  }

  return JSON.parse(content) as SEOAnalysis;
}

function buildPrompt(report: GSCReport): string {
  const { siteUrl, dateRange, queries, pages, summary } = report;

  return `# Google Search Console Report
- Site: ${siteUrl}
- Period: ${dateRange.start} ~ ${dateRange.end}

## Summary
- Total Clicks: ${summary.totalClicks.toLocaleString()}
- Total Impressions: ${summary.totalImpressions.toLocaleString()}
- Average CTR: ${(summary.averageCtr * 100).toFixed(2)}%
- Average Position: ${summary.averagePosition.toFixed(1)}

## Top Queries (by clicks)
${queries
  .slice(0, 15)
  .map(
    (q, i) =>
      `${i + 1}. "${q.keys[0]}" - Clicks: ${q.clicks}, Impressions: ${q.impressions}, CTR: ${(q.ctr * 100).toFixed(1)}%, Position: ${q.position.toFixed(1)}`
  )
  .join("\n")}

## Top Pages (by clicks)
${pages
  .slice(0, 15)
  .map(
    (p, i) =>
      `${i + 1}. ${p.keys[0]} - Clicks: ${p.clicks}, Impressions: ${p.impressions}, CTR: ${(p.ctr * 100).toFixed(1)}%, Position: ${p.position.toFixed(1)}`
  )
  .join("\n")}

Please analyze this data and provide insights.`;
}
