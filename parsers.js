/**
 * parsers.js - 문제 정보 추출 관련 함수들
 */

function extractProblemInfo() {
  const titleNode = document.querySelector(".problem_title h3");
  const titleRaw = titleNode ? titleNode.textContent.trim() : document.title.trim();
  const number = extractProblemNumber(titleRaw);

  let title = titleRaw
    .replace(/^(\d{3,6})\.\s*/, "")           // "2477. " 제거
    .replace(/^\[[^\]]*]\s*/, "")             // "[모의 SW 역량테스트] " 제거
    .replace(/#\d+\s*/, "")                    // "#123 " 패턴 제거
    .replace(/\s+/g, " ")                      // 연속된 공백을 한 개로
    .trim();

  if (!title && titleRaw) {
    title = titleRaw.replace(/^\d{3,6}\.\s*/, "").trim();
  }

  const limits = extractLimits();
  const description = extractDescription();
  const contestProbId =
    document.querySelector("#contestProbId")?.value ||
    document.querySelector('input[name="contestProbId"]')?.value ||
    new URLSearchParams(location.search).get("contestProbId") ||
    "";

  return {
    number,
    title,
    contestProbId,
    memoryLimit: limits.memoryLimit || "파싱 실패",
    timeLimit: limits.timeLimit || "파싱 실패",
    description: description || "파싱 실패"
  };
}

function extractProblemNumber(titleRaw) {
  const titleText = (titleRaw || "").replace(/\s+/g, " ").trim();
  const numberFromHash = (titleText.match(/#(\d{3,6})/) || [])[1];
  if (numberFromHash) return numberFromHash;

  const numberFromDot = (titleText.match(/^(\d{3,6})\./) || [])[1];
  if (numberFromDot) return numberFromDot;

  const titleNode = document.querySelector(".problem_title");
  const titleNodeText = titleNode ? titleNode.textContent.replace(/\s+/g, " ").trim() : "";
  const numberFromTitleNode = (titleNodeText.match(/^(\d{3,6})\./) || [])[1];
  if (numberFromTitleNode) return numberFromTitleNode;

  const ogTitle = document.querySelector('meta[property="og:title"]')?.content || "";
  const numberFromOg = (ogTitle.match(/(?:#|^)(\d{3,6})[.\s]/) || [])[1];
  if (numberFromOg) return numberFromOg;

  const bodyText = document.body?.innerText || "";
  const numberFromBody = (bodyText.match(/(?:^|\n)\s*(\d{3,6})\.\s*[^\n]+/) || [])[1];
  if (numberFromBody) return numberFromBody;

  return "0000";
}


function extractDescription() {
  const preferred = [
    "#collapseOne .box4",
    "#collapseOne .panel-body .box4",
    "#collapseOne .problem_view",
    "#collapseOne .problem_text",
    "#collapseOne .problem_description",
    "#collapseOne .txt",
    "#collapseOne"
  ];
  for (const selector of preferred) {
    const node = document.querySelector(selector);
    if (node) {
      const html = node.innerHTML?.trim();
      if (html && html.length > 50) {
        return removeStyleAttributes(html);
      }
    }
  }

  const fallback = document.querySelector(".problem_view, .problem_text, .problem_description, #problemText, .txt");
  if (fallback) {
    const html = fallback.innerHTML?.trim();
    if (html) return removeStyleAttributes(html);
  }

  return "";
}

function removeStyleAttributes(html) {
  return html.replace(/\s+style\s*=\s*["'][^"']*["']|\s+style\s*=\s*[^\s>]+/gi, "");
}

function extractLimits() {
  const bodyText = document.body?.innerText || "";

  const labelCandidates = Array.from(document.querySelectorAll("th, td, dt, strong, span, li, p, b"));
  const lookup = {};
  for (const node of labelCandidates) {
    const text = normalizeSpace(node.textContent || "");
    if (!text) continue;
    if (isMemoryLabel(text)) {
      const value = cleanLimitValue(readNeighborValue(node));
      if (value) lookup.memoryLimit = value;
    }
    if (isTimeLabel(text)) {
      const value = cleanLimitValue(readNeighborValue(node));
      if (value) lookup.timeLimit = value;
    }
  }

  const memoryRegex = /(메모리(?:\s*제한)?|memory\s*limit)\s*[:：]?\s*([^\n]{1,120})/i;
  const timeRegex = /(시간(?:\s*제한)?|실행\s*시간|time\s*limit)\s*[:：]?\s*([^\n]{1,160})/i;
  const memoryFromText = cleanLimitValue((bodyText.match(memoryRegex) || [])[2] || "");
  const timeFromText = cleanLimitValue((bodyText.match(timeRegex) || [])[2] || "");

  return {
    memoryLimit: lookup.memoryLimit || memoryFromText || "",
    timeLimit: lookup.timeLimit || timeFromText || ""
  };
}

function readNeighborValue(node) {
  const row = node.closest("tr");
  if (row) {
    const cells = Array.from(row.querySelectorAll("th, td"));
    if (cells.length >= 2) {
      const index = cells.indexOf(node.closest("th, td"));
      if (index >= 0 && cells[index + 1]) {
        return normalizeSpace(cells[index + 1].textContent || "");
      }
    }
  }

  const next = node.nextElementSibling;
  if (next) {
    const text = normalizeSpace(next.textContent || "");
    if (text) return text;
  }

  return normalizeSpace(
    (node.parentElement?.textContent || "").replace(node.textContent || "", "")
  );
}

function normalizeSpace(value) {
  return (value || "").replace(/\s+/g, " ").trim();
}

function cleanLimitValue(value) {
  return normalizeSpace(value).replace(/^[:：]\s*/, "");
}

function isMemoryLabel(text) {
  const normalized = normalizeSpace(text).replace(/[:：]$/, "");
  return /^(메모리|메모리\s*제한|memory\s*limit)$/i.test(normalized);
}

function isTimeLabel(text) {
  const normalized = normalizeSpace(text).replace(/[:：]$/, "");
  return /^(시간|시간\s*제한|실행\s*시간|time\s*limit)$/i.test(normalized);
}

