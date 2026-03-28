import OpenAI from "openai";
import { config } from "../config/index.js";
import type { GSCReport, SEOReportData } from "../types/index.js";

const openai = new OpenAI({
  apiKey: config.deepseek.apiKey,
  baseURL: "https://api.deepseek.com",
  timeout: 180_000,
});

export async function analyzeReport(report: GSCReport): Promise<SEOReportData> {
  const prompt = buildPrompt(report);

  console.log("[DeepSeek] 프롬프트 길이:", prompt.length, "자");
  console.log("[DeepSeek] API 요청 시작...");

  const startTime = Date.now();

  try {
    const response = await openai.chat.completions.create({
      model: config.deepseek.model,
      messages: [
        {
          role: "system",
          content: `SEO 전문 분석가로서 GSC 데이터를 분석하고 JSON으로 반환해. 한국어로 작성. 응답은 간결하게, 텍스트를 짧게 유지해서 토큰을 절약해.

JSON 구조:
{"overview":{"score":0~100,"assessment":"문제 진단 중심 2문장","highlights":["특이사항 3개(수치나열X, 변화와 원인 중심)"]},"metrics":{"clicks":{"value":N,"trend":"up|down|stable","changePercent":N},"impressions":{...},"ctr":{...},"position":{...}},"dailyTrend":[{"date":"MM/DD","clicks":N,"impressions":N}],"keywords":[{"keyword":"","clicks":N,"impressions":N,"ctr":0~1,"position":N,"category":"브랜드|정보탐색|거래|네비게이션","priority":"high|medium|low","insight":"주목 이유 한줄"}],"opportunities":[{"keyword":"","impressions":N,"ctr":0~1,"position":N,"suggestion":"구체적 개선안"}],"categoryBreakdown":[{"category":"","count":N,"totalClicks":N,"avgPosition":N}],"pages":[{"path":"경로만","clicks":N,"impressions":N,"ctr":0~1,"position":N,"insight":"문제점/기회 한줄"}],"devices":[{"device":"","percentage":N,"clicks":N}],"countries":[{"country":"","clicks":N,"impressions":N,"percentage":N}],"insights":[{"type":"positive|warning|action","priority":"high|medium|low","title":"","description":"원인+영향 1-2문장"}],"recommendations":[{"priority":"high|medium|low","action":"실행 가능한 구체적 액션"}]}

핵심 규칙:
- keywords: 이상치/변동이 있는 것만 5개. insight는 짧게.
- opportunities: 고노출·저CTR 3개. suggestion은 해당 키워드 맞춤 개선안.
- pages: 특이사항 있는 5개만.
- insights: 5개. 원인 분석 + 놓치고 있는 기회를 수치로. 설명은 1-2문장으로 짧게.
- recommendations: 5개. 추상적 조언 금지, "어떤 페이지의 무엇을 어떻게" 수준.
- devices/countries: 간결하게.
- 수치 나열보다 패턴 발견, 원인 분석, 구체적 솔루션에 집중.`,
        },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
      max_tokens: 8192,
      temperature: 0.3,
    });

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`[DeepSeek] API 응답 수신 (${elapsed}초)`);
    console.log("[DeepSeek] 사용 토큰:", JSON.stringify(response.usage));

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("DeepSeek에서 빈 응답이 반환되었습니다");
    }

    console.log("[DeepSeek] 응답 길이:", content.length, "자");

    const data = JSON.parse(content) as SEOReportData;
    console.log("[DeepSeek] 분석 완료 - 점수:", data.overview.score, "/ 인사이트:", data.insights.length, "개");

    return data;
  } catch (error: any) {
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.error(`[DeepSeek] API 요청 실패 (${elapsed}초 경과)`);
    console.error("[DeepSeek] 에러 타입:", error?.constructor?.name);
    console.error("[DeepSeek] 에러 메시지:", error?.message);
    if (error?.status) console.error("[DeepSeek] HTTP 상태:", error.status);
    if (error?.code) console.error("[DeepSeek] 에러 코드:", error.code);
    throw error;
  }
}

function buildPrompt(report: GSCReport): string {
  const { siteUrl, dateRange, queries, pages, devices, countries, dates, summary } = report;

  return `# Google Search Console 데이터
- 사이트: ${siteUrl}
- 기간: ${dateRange.start} ~ ${dateRange.end}

## 전체 요약
- 총 클릭수: ${summary.totalClicks.toLocaleString()}
- 총 노출수: ${summary.totalImpressions.toLocaleString()}
- 평균 CTR: ${(summary.averageCtr * 100).toFixed(2)}%
- 평균 게재순위: ${summary.averagePosition.toFixed(1)}

## 일별 추이
${dates
  .map((d) => `${d.keys[0]} | 클릭: ${d.clicks}, 노출: ${d.impressions}, CTR: ${(d.ctr * 100).toFixed(1)}%, 순위: ${d.position.toFixed(1)}`)
  .join("\n")}

## 상위 검색 쿼리
${queries
  .map((q, i) => `${i + 1}. "${q.keys[0]}" | 클릭: ${q.clicks}, 노출: ${q.impressions}, CTR: ${(q.ctr * 100).toFixed(1)}%, 순위: ${q.position.toFixed(1)}`)
  .join("\n")}

## 상위 페이지
${pages
  .map((p, i) => `${i + 1}. ${p.keys[0]} | 클릭: ${p.clicks}, 노출: ${p.impressions}, CTR: ${(p.ctr * 100).toFixed(1)}%, 순위: ${p.position.toFixed(1)}`)
  .join("\n")}

## 디바이스별
${devices
  .map((d) => `${d.keys[0]} | 클릭: ${d.clicks}, 노출: ${d.impressions}, CTR: ${(d.ctr * 100).toFixed(1)}%`)
  .join("\n")}

## 국가별
${countries
  .map((c) => `${c.keys[0]} | 클릭: ${c.clicks}, 노출: ${c.impressions}`)
  .join("\n")}

이 데이터를 분석해줘.`;
}
