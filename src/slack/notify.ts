import { config } from "../config/index.js";

interface UploadURLResponse {
  ok: boolean;
  upload_url: string;
  file_id: string;
  error?: string;
}

interface CompleteResponse {
  ok: boolean;
  error?: string;
}

async function getUploadUrl(filename: string, length: number): Promise<UploadURLResponse> {
  const res = await fetch("https://slack.com/api/files.getUploadURLExternal", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.slack.botToken}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ filename, length: length.toString() }),
  });

  const data = (await res.json()) as UploadURLResponse;
  if (!data.ok) throw new Error(`Slack 업로드 URL 요청 실패: ${data.error}`);
  return data;
}

export async function uploadImagesToSlack(images: Buffer[], filenamePrefix: string): Promise<void> {
  console.log(`[Slack] ${images.length}장 이미지 업로드 시작...`);

  const fileIds: Array<{ id: string; title: string }> = [];

  for (let i = 0; i < images.length; i++) {
    const filename = `${filenamePrefix}-${i + 1}.png`;
    const titles = ["개요", "트렌드 & 키워드", "인사이트 & 제안"];

    const urlData = await getUploadUrl(filename, images[i].byteLength);

    await fetch(urlData.upload_url, {
      method: "POST",
      body: new Uint8Array(images[i]),
    });

    fileIds.push({ id: urlData.file_id, title: `SEO Report ${i + 1}/3 — ${titles[i]}` });
    console.log(`[Slack] ${i + 1}/${images.length}장 업로드 완료`);
  }

  console.log("[Slack] 채널에 공유 중...");

  const completeRes = await fetch("https://slack.com/api/files.completeUploadExternal", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.slack.botToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      files: fileIds,
      channel_id: config.slack.channelId,
      initial_comment: "📊 GSC SEO 주간 리포트가 도착했습니다.",
    }),
  });

  const completeData = (await completeRes.json()) as CompleteResponse;
  if (!completeData.ok) {
    throw new Error(`Slack 파일 공유 실패: ${completeData.error}`);
  }

  console.log("[Slack] 리포트 이미지 전송 완료");
}
