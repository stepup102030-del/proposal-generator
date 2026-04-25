const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

const DEFAULT_PROMPT = `당신은 전문 제안서 작성 전문가입니다.
아래 웹사이트 정보를 분석하고, 이 기업/서비스에 최적화된 전문 제안서를 작성해주세요.

제안서는 다음 구조로 작성하세요:
1. 제안 개요
2. 현황 분석
3. 제안 내용
4. 기대 효과
5. 추진 일정 (안)

웹사이트 정보:
---
{{url_content}}
---

전문적이고 설득력 있는 한국어 제안서를 작성해주세요.`;

export function buildPrompt(template: string, urlContent: string): string {
  return template.replace("{{url_content}}", urlContent);
}

export async function streamProposal(
  urlContent: string,
  promptTemplate?: string
): Promise<ReadableStream<Uint8Array>> {
  const model = process.env.OPENROUTER_MODEL ?? "anthropic/claude-opus-4-5";
  const prompt = buildPrompt(promptTemplate ?? DEFAULT_PROMPT, urlContent);

  const response = await fetch(OPENROUTER_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
      "X-Title": "AI Proposal Generator",
    },
    body: JSON.stringify({
      model,
      stream: true,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenRouter API 오류 (${response.status}): ${err}`);
  }

  return response.body!;
}

export const DEFAULT_PROMPT_TEMPLATE = DEFAULT_PROMPT;
