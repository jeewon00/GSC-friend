import { validateConfig } from "./config/index.js";
import { buildPages } from "./render/template.js";
import { htmlToImages } from "./render/screenshot.js";
import { uploadImagesToSlack } from "./slack/notify.js";
import type { SEOReportData } from "./types/index.js";

const mockData: SEOReportData = {
  overview: {
    score: 72,
    assessment: "전반적으로 양호한 SEO 성과를 보이고 있으나, CTR 개선과 주요 키워드의 순위 상승이 필요합니다. 브랜드 키워드의 검색량은 안정적이며, 정보탐색 키워드에서 성장 기회가 보입니다.",
    highlights: [
      "브랜드 키워드 '트로스트' CTR 62.8%로 전주 대비 상승",
      "우울증 테스트 관련 키워드 클릭수 전주 대비 12% 증가",
      "모바일 트래픽 비중 78%로 모바일 최적화 중요도 증가",
      "주말(토·일) 클릭수가 평일 대비 15% 감소 패턴 확인",
    ],
  },
  metrics: {
    clicks: { value: 1782, trend: "up", changePercent: 5.2 },
    impressions: { value: 70219, trend: "down", changePercent: 2.1 },
    ctr: { value: 0.0254, trend: "up", changePercent: 7.5 },
    position: { value: 3.8, trend: "stable", changePercent: 0.3 },
  },
  dailyTrend: [
    { date: "03/22", clicks: 240, impressions: 9800 },
    { date: "03/23", clicks: 280, impressions: 10200 },
    { date: "03/24", clicks: 210, impressions: 8500 },
    { date: "03/25", clicks: 260, impressions: 10100 },
    { date: "03/26", clicks: 300, impressions: 11000 },
    { date: "03/27", clicks: 250, impressions: 10300 },
    { date: "03/28", clicks: 242, impressions: 10319 },
  ],
  keywords: [
    { keyword: "트로스트", clicks: 81, impressions: 129, ctr: 0.628, position: 1.2, category: "브랜드", priority: "high", insight: "브랜드 키워드로 높은 CTR 유지 중" },
    { keyword: "패션 우울증 테스트", clicks: 64, impressions: 106, ctr: 0.604, position: 1.8, category: "정보탐색", priority: "high", insight: "니치 키워드로 높은 전환 기대" },
    { keyword: "mbti 궁합", clicks: 55, impressions: 2556, ctr: 0.022, position: 8.1, category: "정보탐색", priority: "medium", insight: "노출은 많으나 순위가 낮아 CTR이 저조" },
    { keyword: "소설 추천", clicks: 45, impressions: 956, ctr: 0.047, position: 5.3, category: "정보탐색", priority: "medium", insight: "콘텐츠 경쟁이 치열한 키워드" },
    { keyword: "우울증 테스트", clicks: 45, impressions: 581, ctr: 0.077, position: 4.2, category: "정보탐색", priority: "high", insight: "높은 노출 대비 CTR 개선 여지 있음" },
    { keyword: "캐릭터", clicks: 35, impressions: 11072, ctr: 0.003, position: 15.2, category: "정보탐색", priority: "low", insight: "범용 키워드로 타겟팅 어려움" },
    { keyword: "infp 연락", clicks: 34, impressions: 56, ctr: 0.607, position: 1.5, category: "정보탐색", priority: "medium", insight: "MBTI 관련 니치 키워드 강세" },
    { keyword: "고지능 adhd", clicks: 26, impressions: 241, ctr: 0.108, position: 3.8, category: "정보탐색", priority: "medium", insight: "정신건강 관련 롱테일 키워드" },
    { keyword: "intj 남자", clicks: 22, impressions: 714, ctr: 0.031, position: 6.4, category: "정보탐색", priority: "low", insight: "MBTI 관련 콘텐츠 유입" },
    { keyword: "성격테스트", clicks: 18, impressions: 420, ctr: 0.043, position: 5.8, category: "거래", priority: "medium", insight: "서비스 직결 키워드, 순위 개선 필요" },
  ],
  opportunities: [
    { keyword: "캐릭터", impressions: 11072, ctr: 0.003, position: 15.2, suggestion: "콘텐츠를 '성격 캐릭터 테스트' 등 구체적 의도로 최적화하면 CTR 개선 가능" },
    { keyword: "mbti 궁합", impressions: 2556, ctr: 0.022, position: 8.1, suggestion: "메타 디스크립션에 '무료 궁합 테스트' 문구를 추가하고 구조화 데이터 적용 권장" },
    { keyword: "intj", impressions: 3442, ctr: 0.005, position: 12.3, suggestion: "INTJ 전용 콘텐츠 허브 페이지를 만들어 순위 집중 공략" },
    { keyword: "심리검사", impressions: 223, ctr: 0.072, position: 4.5, suggestion: "랜딩 페이지를 심리검사 전용으로 개선하면 전환율 상승 기대" },
  ],
  categoryBreakdown: [
    { category: "정보탐색", count: 14, totalClicks: 420, avgPosition: 6.2 },
    { category: "브랜드", count: 2, totalClicks: 115, avgPosition: 1.4 },
    { category: "거래", count: 3, totalClicks: 52, avgPosition: 5.1 },
    { category: "네비게이션", count: 1, totalClicks: 12, avgPosition: 2.3 },
  ],
  pages: [
    { path: "/service/test/", clicks: 176, impressions: 3828, ctr: 0.046, position: 4.5, insight: "메인 서비스 페이지로 안정적인 유입" },
    { path: "/promotion/channel/depressive-check-program/", clicks: 151, impressions: 3599, ctr: 0.042, position: 5.1, insight: "우울증 관련 프로모션 페이지 성과 양호" },
    { path: "/", clicks: 144, impressions: 2223, ctr: 0.065, position: 2.1, insight: "홈페이지 직접 유입, 브랜드 인지도 반영" },
    { path: "/community/jayuu/117454554", clicks: 90, impressions: 2389, ctr: 0.038, position: 7.2, insight: "자유게시판 인기글, 롱테일 유입" },
    { path: "/community/jayuu/115862452", clicks: 74, impressions: 271, ctr: 0.273, position: 2.8, insight: "높은 CTR - 특정 니치 키워드 매칭" },
    { path: "/community/istp/114202454", clicks: 63, impressions: 3858, ctr: 0.016, position: 9.3, insight: "ISTP 관련 커뮤니티 콘텐츠, 순위 개선 여지" },
    { path: "/community/intj/111983699", clicks: 54, impressions: 6494, ctr: 0.008, position: 11.5, insight: "노출 대비 CTR 매우 낮음, 메타 태그 개선 필요" },
    { path: "/community/infp/111606959", clicks: 49, impressions: 362, ctr: 0.135, position: 3.4, insight: "INFP 콘텐츠 양호한 CTR" },
  ],
  devices: [
    { device: "모바일", percentage: 78, clicks: 1390 },
    { device: "데스크톱", percentage: 20, clicks: 356 },
    { device: "태블릿", percentage: 2, clicks: 36 },
  ],
  countries: [
    { country: "한국", clicks: 1720, impressions: 67500, percentage: 96.5 },
    { country: "미국", clicks: 28, impressions: 1200, percentage: 1.6 },
    { country: "일본", clicks: 15, impressions: 680, percentage: 0.8 },
    { country: "캐나다", clicks: 10, impressions: 450, percentage: 0.6 },
    { country: "호주", clicks: 9, impressions: 389, percentage: 0.5 },
  ],
  insights: [
    { type: "positive", priority: "high", title: "브랜드 검색 강세", description: "'트로스트' 키워드가 62.8%의 높은 CTR을 유지하고 있으며, 브랜드 인지도가 안정적입니다. 브랜드 키워드의 검색량 추이도 꾸준합니다." },
    { type: "positive", priority: "medium", title: "정신건강 콘텐츠 성장", description: "우울증 테스트, ADHD 등 정신건강 관련 키워드에서 클릭이 전주 대비 증가하고 있습니다. 콘텐츠 전략이 효과를 보이고 있습니다." },
    { type: "warning", priority: "high", title: "높은 노출 대비 낮은 CTR", description: "'캐릭터'(노출 11K, CTR 0.3%), 'intj'(노출 3.4K, CTR 0.5%) 등 고노출 키워드의 CTR이 매우 낮습니다. 메타 태그 최적화가 시급합니다." },
    { type: "warning", priority: "medium", title: "주말 트래픽 감소 패턴", description: "토·일요일 클릭수가 평일 대비 약 15% 낮은 패턴이 지속되고 있습니다. 주말 타겟 콘텐츠 발행을 고려해볼 만합니다." },
    { type: "action", priority: "high", title: "모바일 최적화 필수", description: "전체 트래픽의 78%가 모바일에서 발생하고 있습니다. Core Web Vitals 점수 확인 및 모바일 UX 개선이 SEO 성과에 직결됩니다." },
  ],
  recommendations: [
    { priority: "high", action: "고노출·저CTR 키워드(캐릭터, intj, mbti 궁합)의 메타 타이틀과 디스크립션을 클릭 유도형으로 개선하세요." },
    { priority: "high", action: "모바일 Core Web Vitals (LCP, CLS, INP)를 점검하고 페이지 로드 속도를 3초 이내로 최적화하세요." },
    { priority: "high", action: "INTJ, ISTP 등 MBTI 유형별 허브 페이지를 만들어 분산된 커뮤니티 트래픽을 집중시키세요." },
    { priority: "medium", action: "'우울증 테스트' 키워드용 전용 랜딩 페이지를 제작하고 FAQ 구조화 데이터를 적용하세요." },
    { priority: "medium", action: "주말 트래픽 확보를 위해 금요일 저녁에 SNS 연동 콘텐츠를 발행하는 전략을 시도하세요." },
    { priority: "low", action: "해외 유입(미국, 일본)이 소규모로 발생 중입니다. 다국어 지원 여부를 장기적으로 검토하세요." },
  ],
};

async function main() {
  validateConfig();

  console.log("[테스트] 목업 데이터로 3장 이미지 생성 및 Slack 전송...");

  const pages = buildPages(mockData, "trost.co.kr", "2026-03-21 ~ 2026-03-28");
  const images = await htmlToImages(pages);
  await uploadImagesToSlack(images, "test-report");

  console.log("[테스트] 전송 성공! Slack 채널을 확인하세요.");
}

main().catch((err) => {
  console.error("[테스트] 오류:", err);
  process.exit(1);
});
