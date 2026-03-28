import { validateConfig } from "./config/index.js";
import { sendSlackReport } from "./slack/notify.js";

async function main() {
  validateConfig();

  console.log("[테스트] Slack 메시지 전송 테스트...");

  await sendSlackReport([
    {
      type: "header",
      text: { type: "plain_text", text: "GSC-friend 연결 테스트" },
    },
    { type: "divider" },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: "Slack Webhook 연결이 정상적으로 작동합니다.",
      },
    },
  ]);

  console.log("[테스트] 전송 성공! Slack 채널을 확인하세요.");
}

main().catch((err) => {
  console.error("[테스트] 오류:", err);
  process.exit(1);
});
