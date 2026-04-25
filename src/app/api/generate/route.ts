import { NextRequest } from "next/server";
import { scrapeUrl } from "@/lib/scraper";
import { streamProposal } from "@/lib/openrouter";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { url, promptId } = await req.json();

    if (!url) {
      return new Response(JSON.stringify({ error: "URL이 필요합니다" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const scraped = await scrapeUrl(url);

    let promptTemplate: string | undefined;
    const db = supabaseAdmin();

    if (promptId) {
      const { data } = await db
        .from("prompt_templates")
        .select("content")
        .eq("id", promptId)
        .single();
      promptTemplate = data?.content;
    } else {
      const { data } = await db
        .from("prompt_templates")
        .select("content")
        .eq("is_default", true)
        .single();
      promptTemplate = data?.content;
    }

    const rawStream = await streamProposal(scraped.text, promptTemplate);

    // OpenRouter가 에러를 JSON으로 반환하는 경우 감지
    const reader = rawStream.getReader();
    const { value: firstChunk, done: firstDone } = await reader.read();

    if (!firstDone && firstChunk) {
      const firstText = new TextDecoder().decode(firstChunk);
      if (firstText.trimStart().startsWith("{")) {
        try {
          const parsed = JSON.parse(firstText);
          const msg = parsed?.error?.message ?? parsed?.message ?? "AI 모델 오류가 발생했습니다";
          return new Response(JSON.stringify({ error: msg }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        } catch {
          // JSON 파싱 실패 → SSE일 수 있으므로 그냥 통과
        }
      }

      // 정상 SSE: 첫 청크를 다시 붙여서 스트림 재조립
      const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
      const writer = writable.getWriter();
      writer.write(firstChunk);
      (async () => {
        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            writer.write(value);
          }
        } finally {
          writer.close();
        }
      })();

      return new Response(readable, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          "X-Url-Title": encodeURIComponent(scraped.title),
        },
      });
    }

    return new Response(JSON.stringify({ error: "빈 응답을 받았습니다" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
