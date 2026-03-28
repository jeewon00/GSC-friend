import { google } from "googleapis";
import { readFile, writeFile } from "fs/promises";
import { existsSync } from "fs";
import { createServer } from "http";
import open from "open";
import { config } from "../config/index.js";

const SCOPES = ["https://www.googleapis.com/auth/webmasters.readonly"];
const TOKEN_PATH = "./token.json";

export async function getAuthClient() {
  const oauth2Client = new google.auth.OAuth2(
    config.google.clientId,
    config.google.clientSecret,
    "http://localhost:3000/callback"
  );

  if (existsSync(TOKEN_PATH)) {
    const tokenData = JSON.parse(await readFile(TOKEN_PATH, "utf-8"));
    oauth2Client.setCredentials(tokenData);

    // 토큰 만료 시 자동 갱신
    oauth2Client.on("tokens", async (tokens) => {
      const existing = JSON.parse(await readFile(TOKEN_PATH, "utf-8"));
      await writeFile(TOKEN_PATH, JSON.stringify({ ...existing, ...tokens }), "utf-8");
      console.log("[Auth] 토큰이 자동 갱신되었습니다");
    });

    return oauth2Client;
  }

  throw new Error(
    "토큰이 없습니다. 먼저 'npm run auth'를 실행하여 Google 로그인을 완료하세요."
  );
}

export async function authorize() {
  const oauth2Client = new google.auth.OAuth2(
    config.google.clientId,
    config.google.clientSecret,
    "http://localhost:3000/callback"
  );

  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: SCOPES,
    prompt: "consent",
  });

  return new Promise<void>((resolve, reject) => {
    const server = createServer(async (req, res) => {
      if (!req.url?.startsWith("/callback")) return;

      const url = new URL(req.url, "http://localhost:3000");
      const code = url.searchParams.get("code");

      if (!code) {
        res.end("인증 코드가 없습니다. 다시 시도해주세요.");
        reject(new Error("인증 코드 없음"));
        return;
      }

      try {
        const { tokens } = await oauth2Client.getToken(code);
        await writeFile(TOKEN_PATH, JSON.stringify(tokens), "utf-8");

        res.end("인증 완료! 이 창을 닫아도 됩니다.");
        console.log("[Auth] 인증 완료! 토큰이 저장되었습니다.");

        server.close();
        resolve();
      } catch (err) {
        res.end("인증 실패. 다시 시도해주세요.");
        reject(err);
      }
    });

    server.listen(3000, () => {
      console.log("[Auth] 브라우저에서 Google 로그인 페이지를 엽니다...");
      open(authUrl);
    });
  });
}
