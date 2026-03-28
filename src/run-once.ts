import { config, validateConfig } from "./config/index.js";
import { fetchGSCReport } from "./gsc/client.js";
import { analyzeReport } from "./analysis/deepseek.js";
import { buildPages } from "./render/template.js";
import { htmlToImages } from "./render/screenshot.js";
import { uploadImagesToSlack } from "./slack/notify.js";

async function run() {
  validateConfig();

  console.log("[GSC-friend] 1회 리포트 실행 시작...");

  try {
    console.log("[GSC-friend] GSC 데이터 수집 중...");
    const report = await fetchGSCReport();

    console.log("[GSC-friend] DeepSeek 분석 중...");
    const analysis = await analyzeReport(report);

    console.log("[GSC-friend] HTML 렌더링 중...");
    const period = `${report.dateRange.start} ~ ${report.dateRange.end}`;
    const pages = buildPages(analysis, config.gsc.siteUrl, period);

    console.log("[GSC-friend] 이미지 생성 중...");
    const images = await htmlToImages(pages);

    console.log("[GSC-friend] Slack 전송 중...");
    await uploadImagesToSlack(images, `seo-report-${report.dateRange.end}`);

    console.log("[GSC-friend] 완료!");
  } catch (error) {
    console.error("[GSC-friend] 오류 발생:", error);
    process.exit(1);
  }
}

run();
