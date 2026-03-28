import "dotenv/config";

export const config = {
  gsc: {
    siteUrl: process.env.GSC_SITE_URL!,
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  },
  deepseek: {
    apiKey: process.env.DEEPSEEK_API_KEY!,
    model: "deepseek-chat",
  },
  slack: {
    webhookUrl: process.env.SLACK_WEBHOOK_URL!,
  },
} as const;

export function validateConfig() {
  const required = [
    ["GSC_SITE_URL", config.gsc.siteUrl],
    ["GOOGLE_CLIENT_ID", config.google.clientId],
    ["GOOGLE_CLIENT_SECRET", config.google.clientSecret],
    ["DEEPSEEK_API_KEY", config.deepseek.apiKey],
    ["SLACK_WEBHOOK_URL", config.slack.webhookUrl],
  ] as const;

  const missing = required.filter(([, value]) => !value).map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(`필수 환경변수가 설정되지 않았습니다: ${missing.join(", ")}`);
  }
}
