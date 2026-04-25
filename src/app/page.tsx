"use client";

import { useState, useEffect, useRef } from "react";
import UrlInputForm from "@/components/UrlInputForm";
import ProposalResult from "@/components/ProposalResult";

interface PromptTemplate {
  id: string;
  name: string;
  is_default: boolean;
}

export default function HomePage() {
  const [prompts, setPrompts] = useState<PromptTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [proposal, setProposal] = useState("");
  const [currentUrl, setCurrentUrl] = useState("");
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    fetch("/api/prompts")
      .then((r) => r.json())
      .then(setPrompts)
      .catch(() => {});
  }, []);

  const handleGenerate = async (url: string, promptId: string | null) => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setIsLoading(true);
    setIsStreaming(false);
    setProposal("");
    setCurrentUrl(url);
    setError("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, promptId }),
        signal: ctrl.signal,
      });

      if (!res.ok) {
        const { error: msg } = await res.json();
        throw new Error(msg);
      }

      setIsLoading(false);
      setIsStreaming(true);

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6).trim();
          if (data === "[DONE]") continue;

          try {
            const json = JSON.parse(data);
            const delta = json.choices?.[0]?.delta?.content;
            if (delta) setProposal((prev) => prev + delta);
          } catch {
            // non-JSON SSE line, skip
          }
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "오류가 발생했습니다");
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">제안서 생성</h1>
        <p className="text-sm text-[#555] mt-1">
          URL을 입력하면 AI가 자동으로 제안서를 작성합니다
        </p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "AI 모델", value: "Claude Opus" },
          { label: "처리 방식", value: "스트리밍" },
          { label: "저장소", value: "Supabase" },
        ].map((stat) => (
          <div key={stat.label} className="glass rounded-xl px-4 py-3">
            <p className="text-[10px] text-[#444] uppercase tracking-wider">{stat.label}</p>
            <p className="text-sm font-medium text-[#888] mt-0.5">{stat.value}</p>
          </div>
        ))}
      </div>

      <UrlInputForm
        onGenerate={handleGenerate}
        isLoading={isLoading}
        prompts={prompts}
      />

      {error && (
        <div className="glass rounded-xl px-4 py-3 border border-red-500/20 fade-in">
          <div className="flex items-center gap-2 text-red-400">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p className="text-xs">{error}</p>
          </div>
        </div>
      )}

      <ProposalResult
        content={proposal}
        isStreaming={isStreaming}
        url={currentUrl}
      />
    </div>
  );
}
