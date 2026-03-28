import type { SEOReportData, Insight, KeywordAnalysis } from "../types/index.js";

const PRIORITY_CLASS = { high: "priority-high", medium: "priority-medium", low: "priority-low" };
const BADGE_CLASS = { high: "badge-high", medium: "badge-medium", low: "badge-low" };
const BADGE_LABEL = { high: "높음", medium: "중간", low: "낮음" };
const INSIGHT_CLASS = { positive: "type-positive", warning: "type-warning", action: "type-action" };
const TREND_CLASS = { up: "up", down: "down", stable: "stable" };

export function buildPages(data: SEOReportData, siteUrl: string, period: string): string[] {
  return [
    buildPage1(data, siteUrl, period),
    buildPage2(data, siteUrl, period),
    buildPage3(data, siteUrl, period),
  ];
}

// ── Page 1: 개요 + 핵심 지표 + 일별 추이 ──

function buildPage1(data: SEOReportData, siteUrl: string, period: string): string {
  const scoreColor = data.overview.score >= 80 ? "#22c55e" : data.overview.score >= 60 ? "#f59e0b" : "#ef4444";

  return wrap(`
<div class="header">
  <h1>SEO Weekly Report</h1>
  <div class="site">${siteUrl}</div>
  <div class="period">${period}</div>
</div>

<div class="score-card">
  <div>
    <div class="score-number">${data.overview.score}</div>
    <div class="score-label">SEO Score</div>
  </div>
  <div class="score-bar">
    <div class="score-bar-bg">
      <div class="score-bar-fill" style="width:${data.overview.score}%;background:${scoreColor}"></div>
    </div>
    <div class="score-assessment">${data.overview.assessment}</div>
  </div>
</div>

<div class="metrics-card">
  ${metricCard("클릭수", data.metrics.clicks)}
  ${metricCard("노출수", data.metrics.impressions)}
  ${metricCard("CTR", data.metrics.ctr, true)}
  ${metricCard("평균 순위", data.metrics.position, false, true)}
</div>

<div class="card">
  <div class="card-title">이번 주 핵심 변화</div>
  ${data.overview.highlights.map((h) => `<div class="highlight-item">· ${h}</div>`).join("")}
</div>

<div class="card">
  <div class="card-title">일별 추이</div>
  <div class="chart-legend">
    <span class="legend-item"><span class="legend-dot" style="background:#111"></span>클릭</span>
    <span class="legend-item"><span class="legend-dot" style="background:#ddd"></span>노출</span>
  </div>
  <div class="chart-bars">${dailyChart(data.dailyTrend)}</div>
</div>

<div class="two-col">
  <div class="card">
    <div class="card-title">디바이스</div>
    ${data.devices.map(deviceRow).join("")}
  </div>
  <div class="card">
    <div class="card-title">국가별 유입</div>
    ${data.countries.map(countryRow).join("")}
  </div>
</div>

<div class="page-indicator">1 / 3</div>
  `);
}

// ── Page 2: 키워드 심층 분석 ──

function buildPage2(data: SEOReportData, siteUrl: string, period: string): string {
  return wrap(`
<div class="page-header">
  <span class="page-header-site">${siteUrl}</span>
  <span class="page-header-period">${period}</span>
</div>

<div class="card">
  <div class="card-title">키워드 카테고리 분포</div>
  <div class="cat-grid">
    ${data.categoryBreakdown.map(categoryCard).join("")}
  </div>
</div>

<div class="card">
  <div class="card-title">상위 키워드 분석</div>
  <div class="table">
    <div class="table-head">
      <div class="col-priority"></div>
      <div class="col-name">키워드</div>
      <div style="width:80px"></div>
      <div class="col-num">클릭</div>
      <div class="col-num">노출</div>
      <div class="col-num">CTR</div>
      <div class="col-num">순위</div>
    </div>
    ${data.keywords.map(keywordRow).join("")}
  </div>
</div>

<div class="card">
  <div class="card-title">성장 기회 키워드</div>
  <div class="card-subtitle">노출은 높지만 CTR이 낮아 개선 시 큰 효과가 기대되는 키워드</div>
  ${data.opportunities.map(opportunityRow).join("")}
</div>

<div class="page-indicator">2 / 3</div>
  `);
}

// ── Page 3: 페이지 + 인사이트 + 개선 제안 ──

function buildPage3(data: SEOReportData, siteUrl: string, period: string): string {
  return wrap(`
<div class="page-header">
  <span class="page-header-site">${siteUrl}</span>
  <span class="page-header-period">${period}</span>
</div>

<div class="card">
  <div class="card-title">상위 페이지 분석</div>
  <div class="table">
    <div class="table-head">
      <div class="col-name">페이지</div>
      <div class="col-num">클릭</div>
      <div class="col-num">노출</div>
      <div class="col-num">CTR</div>
      <div class="col-num">순위</div>
    </div>
    ${data.pages.map(pageRow).join("")}
  </div>
</div>

<div class="card">
  <div class="card-title">핵심 인사이트</div>
  ${data.insights.map(insightRow).join("")}
</div>

<div class="card">
  <div class="card-title">개선 제안</div>
  ${data.recommendations.map(recRow).join("")}
</div>

<div class="footer">GSC-friend · Analyzed by DeepSeek</div>
<div class="page-indicator">3 / 3</div>
  `);
}

// ── Shared wrapper ──

function wrap(body: string): string {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: #f5f5f5;
    color: #333;
    width: 800px;
    padding: 32px;
    -webkit-font-smoothing: antialiased;
  }

  /* ── Header ── */
  .header { margin-bottom: 24px; }
  .header h1 { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 2px; color: #999; margin-bottom: 6px; }
  .header .site { font-size: 22px; font-weight: 700; color: #111; margin-bottom: 2px; }
  .header .period { font-size: 13px; color: #999; }
  .page-header { display: flex; justify-content: space-between; margin-bottom: 20px; }
  .page-header-site { font-size: 13px; font-weight: 600; color: #999; }
  .page-header-period { font-size: 13px; color: #bbb; }

  /* ── Card (모든 섹션의 컨테이너) ── */
  .card {
    background: #fff;
    border: 1px solid #e8e8e8;
    border-radius: 10px;
    padding: 20px 24px;
    margin-bottom: 16px;
  }
  .card-title {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    color: #888;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .card-title::before {
    content: '';
    width: 3px;
    height: 14px;
    background: #111;
    border-radius: 2px;
  }
  .card-subtitle { font-size: 12px; color: #aaa; margin: -10px 0 14px 9px; }

  /* ── Score ── */
  .score-card {
    background: #fff;
    border: 1px solid #e8e8e8;
    border-radius: 10px;
    display: flex;
    align-items: center;
    gap: 24px;
    padding: 24px;
    margin-bottom: 16px;
  }
  .score-number { font-size: 52px; font-weight: 800; color: #111; line-height: 1; }
  .score-label { font-size: 10px; color: #999; text-transform: uppercase; letter-spacing: 1px; margin-top: 4px; }
  .score-bar { flex: 1; }
  .score-bar-bg { height: 4px; background: #eee; border-radius: 2px; overflow: hidden; }
  .score-bar-fill { height: 100%; border-radius: 2px; }
  .score-assessment { font-size: 13px; color: #666; line-height: 1.7; margin-top: 12px; }

  /* ── Metrics ── */
  .metrics-card {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
    margin-bottom: 16px;
  }
  .metric {
    background: #fff;
    border: 1px solid #e8e8e8;
    border-radius: 10px;
    padding: 18px;
    text-align: center;
  }
  .metric-label { font-size: 10px; color: #999; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
  .metric-value { font-size: 26px; font-weight: 700; color: #111; }
  .metric-change { font-size: 12px; margin-top: 6px; font-weight: 600; }
  .up { color: #22c55e; }
  .down { color: #ef4444; }
  .stable { color: #999; }

  /* ── Highlights ── */
  .highlight-item { font-size: 13px; color: #555; line-height: 2; padding-left: 2px; }

  /* ── Chart ── */
  .chart-legend { display: flex; gap: 16px; margin-bottom: 12px; }
  .legend-item { font-size: 10px; color: #999; display: flex; align-items: center; gap: 4px; }
  .legend-dot { width: 8px; height: 8px; border-radius: 2px; }
  .chart-bars { display: flex; align-items: flex-end; gap: 6px; height: 100px; }
  .chart-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .chart-bar-wrap { display: flex; gap: 2px; align-items: flex-end; height: 80px; }
  .chart-bar { width: 18px; min-height: 3px; border-radius: 2px 2px 0 0; }
  .bar-clicks { background: #111; }
  .bar-impressions { background: #ddd; }
  .chart-label { font-size: 10px; color: #999; }

  /* ── Two column ── */
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
  .two-col .card { margin-bottom: 0; }

  /* ── Device ── */
  .device-row { display: flex; align-items: center; margin-bottom: 14px; font-size: 13px; }
  .device-row:last-child { margin-bottom: 0; }
  .device-name { width: 72px; color: #888; }
  .device-bar-bg { flex: 1; height: 5px; background: #f0f0f0; border-radius: 3px; margin: 0 12px; overflow: hidden; }
  .device-bar-fill { height: 100%; background: #111; border-radius: 3px; }
  .device-pct { width: 36px; text-align: right; color: #555; font-weight: 600; font-size: 12px; }

  /* ── Country ── */
  .country-row { display: flex; align-items: center; margin-bottom: 10px; font-size: 13px; }
  .country-row:last-child { margin-bottom: 0; }
  .country-name { flex: 1; color: #555; }
  .country-clicks { width: 60px; text-align: right; color: #111; font-weight: 600; }
  .country-pct { width: 44px; text-align: right; color: #aaa; font-size: 12px; }

  /* ── Category breakdown ── */
  .cat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
  .cat-item {
    background: #f8f8f8;
    border-radius: 8px;
    padding: 14px;
    text-align: center;
  }
  .cat-name { font-size: 10px; color: #999; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; }
  .cat-clicks { font-size: 20px; font-weight: 700; color: #111; }
  .cat-meta { font-size: 11px; color: #aaa; margin-top: 4px; }

  /* ── Table ── */
  .table { width: 100%; }
  .table-head { display: flex; padding: 8px 0; border-bottom: 2px solid #f0f0f0; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #aaa; }
  .table-row { display: flex; align-items: center; padding: 11px 0; border-bottom: 1px solid #f5f5f5; font-size: 13px; }
  .table-row:last-child { border-bottom: none; }
  .col-priority { width: 12px; margin-right: 12px; flex-shrink: 0; }
  .col-priority .dot { width: 6px; height: 6px; border-radius: 50%; }
  .col-name { flex: 1; color: #111; font-weight: 500; }
  .col-tag { font-size: 10px; color: #888; background: #f5f5f5; padding: 2px 8px; border-radius: 3px; margin: 0 10px; }
  .col-num { width: 65px; text-align: right; color: #666; font-variant-numeric: tabular-nums; }
  .row-insight { font-size: 11px; color: #aaa; padding: 0 0 6px 24px; line-height: 1.5; }
  .page-row-insight { font-size: 11px; color: #aaa; padding: 0 0 6px 0; line-height: 1.5; }
  .priority-high { background: #ef4444; }
  .priority-medium { background: #f59e0b; }
  .priority-low { background: #ccc; }

  /* ── Opportunity ── */
  .opp-item { padding: 12px 0; border-bottom: 1px solid #f0f0f0; }
  .opp-item:last-child { border-bottom: none; }
  .opp-head { display: flex; justify-content: space-between; align-items: center; }
  .opp-keyword { font-size: 13px; font-weight: 600; color: #111; }
  .opp-stats { font-size: 11px; color: #aaa; }
  .opp-suggestion { font-size: 12px; color: #666; margin-top: 4px; line-height: 1.5; padding-left: 1px; }

  /* ── Insight ── */
  .insight-item { margin-bottom: 14px; padding: 14px 16px; background: #f8f8f8; border-radius: 8px; border-left: 3px solid #ddd; }
  .insight-item:last-child { margin-bottom: 0; }
  .insight-item.positive { border-left-color: #22c55e; }
  .insight-item.warning { border-left-color: #f59e0b; }
  .insight-item.action { border-left-color: #ef4444; }
  .insight-head { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; color: #111; margin-bottom: 4px; }
  .insight-icon { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
  .insight-desc { font-size: 12px; color: #777; padding-left: 14px; line-height: 1.6; }
  .type-positive { background: #22c55e; }
  .type-warning { background: #f59e0b; }
  .type-action { background: #ef4444; }

  /* ── Recommendation ── */
  .rec-item { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 12px; font-size: 13px; line-height: 1.6; color: #555; }
  .rec-item:last-child { margin-bottom: 0; }
  .rec-badge { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; padding: 2px 6px; border-radius: 2px; flex-shrink: 0; margin-top: 3px; }
  .badge-high { background: #ef4444; color: #fff; }
  .badge-medium { background: #f59e0b; color: #fff; }
  .badge-low { background: #e0e0e0; color: #888; }

  /* ── Footer / Page indicator ── */
  .footer { text-align: center; font-size: 10px; color: #ccc; padding-top: 12px; letter-spacing: 1px; text-transform: uppercase; }
  .page-indicator { text-align: right; font-size: 10px; color: #ccc; margin-top: 12px; letter-spacing: 1px; }
</style>
</head>
<body>
${body}
</body>
</html>`;
}

// ── Components ──

function metricCard(label: string, m: { value: number; trend: string; changePercent: number }, isPercent = false, isPosition = false) {
  const trend = m.trend as "up" | "down" | "stable";
  const cls = isPosition
    ? (trend === "down" ? "up" : trend === "up" ? "down" : "stable")
    : TREND_CLASS[trend];
  const sign = isPosition
    ? (trend === "down" ? "+" : trend === "up" ? "-" : "")
    : (trend === "up" ? "+" : trend === "down" ? "-" : "");
  const displayValue = isPercent
    ? `${(m.value * 100).toFixed(1)}%`
    : isPosition
      ? m.value.toFixed(1)
      : m.value.toLocaleString();

  return `<div class="metric">
    <div class="metric-label">${label}</div>
    <div class="metric-value">${displayValue}</div>
    <div class="metric-change ${cls}">${sign}${Math.abs(m.changePercent).toFixed(1)}%</div>
  </div>`;
}

function dailyChart(trend: SEOReportData["dailyTrend"]) {
  const maxC = Math.max(...trend.map((d) => d.clicks), 1);
  const maxI = Math.max(...trend.map((d) => d.impressions), 1);

  return trend.map((d) =>
    `<div class="chart-col">
      <div class="chart-bar-wrap">
        <div class="chart-bar bar-impressions" style="height:${(d.impressions / maxI) * 70 + 10}px"></div>
        <div class="chart-bar bar-clicks" style="height:${(d.clicks / maxC) * 70 + 10}px"></div>
      </div>
      <div class="chart-label">${d.date}</div>
    </div>`
  ).join("");
}

function categoryCard(c: SEOReportData["categoryBreakdown"][number]) {
  return `<div class="cat-item">
    <div class="cat-name">${c.category}</div>
    <div class="cat-clicks">${c.totalClicks}</div>
    <div class="cat-meta">${c.count}개 키워드 · 순위 ${c.avgPosition.toFixed(1)}</div>
  </div>`;
}

function keywordRow(kw: KeywordAnalysis) {
  return `<div class="table-row">
    <div class="col-priority"><div class="dot ${PRIORITY_CLASS[kw.priority]}"></div></div>
    <div class="col-name">${kw.keyword}</div>
    <div class="col-tag">${kw.category}</div>
    <div class="col-num">${kw.clicks}</div>
    <div class="col-num">${kw.impressions.toLocaleString()}</div>
    <div class="col-num">${(kw.ctr * 100).toFixed(1)}%</div>
    <div class="col-num">${kw.position.toFixed(1)}</div>
  </div>
  <div class="row-insight">${kw.insight}</div>`;
}

function opportunityRow(o: SEOReportData["opportunities"][number]) {
  return `<div class="opp-item">
    <div class="opp-head">
      <div class="opp-keyword">${o.keyword}</div>
      <div class="opp-stats">노출 ${o.impressions.toLocaleString()} · CTR ${(o.ctr * 100).toFixed(1)}% · 순위 ${o.position.toFixed(1)}</div>
    </div>
    <div class="opp-suggestion">→ ${o.suggestion}</div>
  </div>`;
}

function pageRow(p: SEOReportData["pages"][number]) {
  return `<div class="table-row">
    <div class="col-name">${p.path}</div>
    <div class="col-num">${p.clicks}</div>
    <div class="col-num">${p.impressions.toLocaleString()}</div>
    <div class="col-num">${(p.ctr * 100).toFixed(1)}%</div>
    <div class="col-num">${p.position.toFixed(1)}</div>
  </div>
  <div class="page-row-insight">${p.insight}</div>`;
}

function deviceRow(d: SEOReportData["devices"][number]) {
  return `<div class="device-row">
    <div class="device-name">${d.device}</div>
    <div class="device-bar-bg"><div class="device-bar-fill" style="width:${d.percentage}%"></div></div>
    <div class="device-pct">${d.percentage}%</div>
  </div>`;
}

function countryRow(c: SEOReportData["countries"][number]) {
  return `<div class="country-row">
    <div class="country-name">${c.country}</div>
    <div class="country-clicks">${c.clicks.toLocaleString()}</div>
    <div class="country-pct">${c.percentage}%</div>
  </div>`;
}

function insightRow(i: Insight) {
  return `<div class="insight-item ${i.type}">
    <div class="insight-head"><div class="insight-icon ${INSIGHT_CLASS[i.type]}"></div>${i.title}</div>
    <div class="insight-desc">${i.description}</div>
  </div>`;
}

function recRow(r: SEOReportData["recommendations"][number]) {
  return `<div class="rec-item">
    <div class="rec-badge ${BADGE_CLASS[r.priority]}">${BADGE_LABEL[r.priority]}</div>
    <div>${r.action}</div>
  </div>`;
}
