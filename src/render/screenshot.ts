import puppeteer from "puppeteer";

export async function htmlToImages(pages: string[]): Promise<Buffer[]> {
  console.log(`[Render] Puppeteer 브라우저 시작... (${pages.length}장)`);
  const browser = await puppeteer.launch({ headless: true });

  try {
    const images: Buffer[] = [];

    for (let i = 0; i < pages.length; i++) {
      const page = await browser.newPage();
      await page.setViewport({ width: 800, height: 600, deviceScaleFactor: 2 });
      await page.setContent(pages[i], { waitUntil: "networkidle0" });

      const body = await page.$("body");
      if (!body) throw new Error(`${i + 1}장: body 요소를 찾을 수 없습니다`);

      const screenshot = await body.screenshot({ type: "png" });
      images.push(Buffer.from(screenshot));

      console.log(`[Render] ${i + 1}/${pages.length}장 완료 (${(screenshot.byteLength / 1024).toFixed(0)}KB)`);
      await page.close();
    }

    return images;
  } finally {
    await browser.close();
  }
}
