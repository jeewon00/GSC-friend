import { validateConfig } from "./config/index.js";
import { fetchGSCReport } from "./gsc/client.js";

async function main() {
  validateConfig();

  console.log("[테스트] GSC 데이터 수집 중...\n");
  const report = await fetchGSCReport();

  console.log(`사이트: ${report.siteUrl}`);
  console.log(`기간: ${report.dateRange.start} ~ ${report.dateRange.end}\n`);

  console.log("=== 요약 ===");
  console.log(`총 클릭수: ${report.summary.totalClicks}`);
  console.log(`총 노출수: ${report.summary.totalImpressions}`);
  console.log(`평균 CTR: ${(report.summary.averageCtr * 100).toFixed(2)}%`);
  console.log(`평균 게재순위: ${report.summary.averagePosition.toFixed(1)}\n`);

  console.log("=== 상위 검색 쿼리 ===");
  report.queries.forEach((q, i) => {
    console.log(`${i + 1}. "${q.keys[0]}" - 클릭: ${q.clicks}, 노출: ${q.impressions}`);
  });

  console.log("\n=== 상위 페이지 ===");
  report.pages.forEach((p, i) => {
    console.log(`${i + 1}. ${p.keys[0]} - 클릭: ${p.clicks}, 노출: ${p.impressions}`);
  });
}

main().catch((err) => {
  console.error("[테스트] 오류:", err);
  process.exit(1);
});
