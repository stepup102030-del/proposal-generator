"use client";

import { useState, FormEvent } from "react";
import GlassCard from "./GlassCard";

interface UrlInputFormProps {
  onGenerate: (url: string, promptId: string | null) => void;
  isLoading: boolean;
  prompts: Array<{ id: string; name: string; is_default: boolean }>;
}

export default function UrlInputForm({ onGenerate, isLoading, prompts }: UrlInputFormProps) {
  const [url, setUrl] = useState("");
  const [selectedPromptId, setSelectedPromptId] = useState<string>("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!url.trim() || isLoading) return;

    let parsedUrl = url.trim();
    if (!parsedUrl.startsWith("http://") && !parsedUrl.startsWith("https://")) {
      parsedUrl = "https://" + parsedUrl;
    }
    onGenerate(parsedUrl, selectedPromptId || null);
  };

  const defaultPrompt = prompts.find((p) => p.is_default);

  return (
    <GlassCard className="p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* URL Input */}
        <div>
          <label className="block text-xs font-medium text-[#666] mb-2 uppercase tracking-wider">
            웹사이트 URL
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#444]">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full bg-white/4 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-[#444] outline-none focus:border-white/25 focus:bg-white/6 transition-all"
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Prompt Template Selector */}
        {prompts.length > 0 && (
          <div>
            <label className="block text-xs font-medium text-[#666] mb-2 uppercase tracking-wider">
              프롬프트 템플릿
            </label>
            <select
              value={selectedPromptId}
              onChange={(e) => setSelectedPromptId(e.target.value)}
              className="w-full bg-white/4 border border-white/10 rounded-xl px-3.5 py-3 text-sm text-white outline-none focus:border-white/25 transition-all appearance-none cursor-pointer"
              disabled={isLoading}
            >
              <option value="" className="bg-[#111]">
                {defaultPrompt ? `기본: ${defaultPrompt.name}` : "기본 프롬프트"}
              </option>
              {prompts.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#111]">
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={!url.trim() || isLoading}
          className="w-full py-3 rounded-xl text-sm font-medium transition-all duration-150 flex items-center justify-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
          style={{
            background: isLoading ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.9)',
            color: isLoading ? '#fff' : '#000',
          }}
        >
          {isLoading ? (
            <>
              <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
              제안서 생성 중...
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
              제안서 생성
            </>
          )}
        </button>
      </form>
    </GlassCard>
  );
}
