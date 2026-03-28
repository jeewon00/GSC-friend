import OpenAI from "openai";
import { config } from "../config/index.js";
import type { GSCReport, SlackBlock } from "../types/index.js";

const openai = new OpenAI({
  apiKey: config.deepseek.apiKey,
  baseURL: "https://api.deepseek.com",
  timeout: 60_000,
});

export async function analyzeReport(report: GSCReport): Promise<SlackBlock[]> {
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
          content: `너는 SEO 전문 분석가야. Google Search Console 데이터를 분석하고, 그 결과를 Slack Block Kit JSON으로 직접 구성해서 반환해.

반드시 아래 규칙을 지켜:
- 응답은 { "blocks": [...] } 형태의 JSON이어야 해
- Slack Block Kit 문법만 사용해 (header, section, divider, context 등)
- 모든 텍스트는 한국어로 작성해
- mrkdwn 포맷을 적극 활용해 (볼드, 이모지, 리스트 등)
- 데이터 수치는 정확하게 포함해
- 내용 구성은 자유롭게 하되, 아래 항목을 반드시 포함해:
  1. 리포트 제목과 기간
  2. 핵심 지표 요약 (클릭, 노출, CTR, 게재순위)
  3. 일별 추이에서 발견되는 특이점
  4. 디바이스/국가별 인사이트
  5. 상위 키워드 & 페이지 분석
  6. 종합 평가와 개선 제안
- 보기 좋게 divider, 이모지, 볼드를 적절히 활용해서 가독성을 높여줘`,
        },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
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

    const parsed = JSON.parse(content);
    const blocks = parsed.blocks as SlackBlock[];

    console.log("[DeepSeek] 생성된 블록 수:", blocks.length);

    return blocks;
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

이 데이터를 분석하여 Slack Block Kit JSON으로 구성해줘.`;
}
