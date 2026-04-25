"use client";

import { useState } from "react";
import GlassCard from "./GlassCard";

interface ProposalResultProps {
  content: string;
  isStreaming: boolean;
  url: string;
  onSaved?: () => void;
}

export default function ProposalResult({ content, isStreaming, url, onSaved }: ProposalResultProps) {
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = async () => {
    if (saving || saved) return;
    setSaving(true);
    try {
      await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, proposal_content: content }),
      });
      setSaved(true);
      onSaved?.();
    } catch {
      // silent fail
    } finally {
      setSaving(false);
    }
  };

  if (!content && !isStreaming) return null;

  return (
    <GlassCard className="p-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-sm font-medium text-white">생성된 제안서</h2>
          <p className="text-xs text-[#555] mt-0.5 truncate max-w-xs">{url}</p>
        </div>
        <div className="flex items-center gap-2">
          {!isStreaming && content && (
            <>
              <button
                onClick={handleSave}
                disabled={saving || saved}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-white/10 text-[#888] hover:text-white hover:border-white/20 transition-all disabled:opacity-40"
              >
                {saved ? (
                  <>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    저장됨
                  </>
                ) : saving ? (
                  "저장 중..."
                ) : (
                  <>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                      <polyline points="17 21 17 13 7 13 7 21" />
                      <polyline points="7 3 7 8 15 8" />
                    </svg>
                    저장
                  </>
                )}
              </button>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-white/10 text-[#888] hover:text-white hover:border-white/20 transition-all"
              >
                {copied ? (
                  <>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    복사됨
                  </>
                ) : (
                  <>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                    복사
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-white/8 mb-4" />

      {/* Content */}
      <div
        className={`text-sm text-[#ccc] leading-relaxed whitespace-pre-wrap font-mono ${isStreaming ? "cursor-blink" : ""}`}
        style={{ minHeight: "120px" }}
      >
        {content || (
          <span className="text-[#444]">AI가 제안서를 작성하고 있습니다...</span>
        )}
      </div>

      {/* Streaming indicator */}
      {isStreaming && (
        <div className="flex items-center gap-1.5 mt-4">
          <div className="flex gap-0.5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-1 h-1 rounded-full bg-white/30 animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
          <span className="text-[10px] text-[#444]">생성 중</span>
        </div>
      )}
    </GlassCard>
  );
}
