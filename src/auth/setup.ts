import { validateConfig } from "../config/index.js";
import { authorize } from "./google.js";

async function main() {
  validateConfig();
  console.log("[Auth] Google OAuth 인증을 시작합니다...");
  await authorize();
  process.exit(0);
}

main().catch((err) => {
  console.error("[Auth] 인증 실패:", err);
  process.exit(1);
});
