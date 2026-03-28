import cron from "node-cron";
import { config, validateConfig } from "./config/index.js";
import { fetchGSCReport } from "./gsc/client.js";
import { analyzeReport } from "./analysis/deepseek.js";
import { buildPages } from "./render/template.js";
import { htmlToImages } from "./render/screenshot.js";
import { uploadImagesToSlack } from "./slack/notify.js";

const CRON_SCHEDULE = "0 9 * * *"; // 매일 오전 9시

async function executeReport() {
  console.log(`[GSC-friend] 리포트 실행 시작: ${new Date().toISOString()}`);

  try {
    const report = await fetchGSCReport();
    console.log("[GSC-friend] GSC 데이터 수집 완료");

    const analysis = await analyzeReport(report);
    console.log("[GSC-friend] AI 분석 완료");

    const period = `${report.dateRange.start} ~ ${report.dateRange.end}`;
    const pages = buildPages(analysis, config.gsc.siteUrl, period);
    const images = await htmlToImages(pages);
    console.log("[GSC-friend] 이미지 생성 완료");

    await uploadImagesToSlack(images, `seo-report-${report.dateRange.end}`);
    console.log("[GSC-friend] Slack 리포트 전송 완료");
  } catch (error) {
    console.error("[GSC-friend] 리포트 실행 실패:", error);
  }
}

function main() {
  validateConfig();

  console.log(`[GSC-friend] 스케줄러 시작`);
  console.log(`[GSC-friend] 실행 주기: ${CRON_SCHEDULE}`);
  console.log(`[GSC-friend] 대상 사이트: ${config.gsc.siteUrl}`);

  cron.schedule(CRON_SCHEDULE, () => {
    executeReport();
  });
}

main();
