import { load } from "cheerio";

export interface ScrapeResult {
  title: string;
  text: string;
  url: string;
}

export async function scrapeUrl(url: string): Promise<ScrapeResult> {
  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7",
    },
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${url} 에 접근할 수 없습니다`);
  }

  const html = await response.text();
  const $ = load(html);

  // Remove noise elements
  $("script, style, noscript, iframe, nav, footer, header, .cookie-banner, #cookie").remove();

  const title = $("title").text().trim() || $("h1").first().text().trim() || "";

  // Extract meaningful text
  const selectors = ["main", "article", "#content", ".content", "#main", ".main", "body"];
  let text = "";

  for (const sel of selectors) {
    const el = $(sel);
    if (el.length) {
      text = el.text();
      break;
    }
  }

  // Normalize whitespace
  text = text
    .replace(/\t/g, " ")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 8000); // cap at 8k chars to avoid token overflow

  if (!text) {
    throw new Error("페이지에서 텍스트를 추출할 수 없습니다");
  }

  return { title, text, url };
}
