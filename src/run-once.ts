import { validateConfig } from "./config/index.js";
import { fetchGSCReport } from "./gsc/client.js";
import { analyzeReport } from "./analysis/deepseek.js";
import { sendSlackReport } from "./slack/notify.js";

async function run() {
  validateConfig();

  console.log("[GSC-friend] 1회 리포트 실행 시작...");

  try {
    console.log("[GSC-friend] GSC 데이터 수집 중...");
    const report = await fetchGSCReport();

    console.log("[GSC-friend] DeepSeek 분석 및 Slack Block Kit 생성 중...");
    const blocks = await analyzeReport(report);

    console.log("[GSC-friend] Slack 전송 중...");
    await sendSlackReport(blocks);

    console.log("[GSC-friend] 완료!");
  } catch (error) {
    console.error("[GSC-friend] 오류 발생:", error);
    process.exit(1);
  }
}

run();
