import { config } from "../config/index.js";
import type { SlackBlock } from "../types/index.js";

export async function sendSlackReport(blocks: SlackBlock[]): Promise<void> {
  console.log("[Slack] 메시지 전송 중...");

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
