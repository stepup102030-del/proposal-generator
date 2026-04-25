"use client";

import { useState } from "react";
import GlassCard from "./GlassCard";

interface Proposal {
  id: string;
  url: string;
  url_title: string | null;
  proposal_content: string;
  created_at: string;
}

interface ProposalCardProps {
  proposal: Proposal;
}

export default function ProposalCard({ proposal }: ProposalCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(proposal.proposal_content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const preview = proposal.proposal_content.slice(0, 180).replace(/\n/g, " ");

  return (
    <GlassCard hover className="overflow-hidden" >
      <div onClick={() => setExpanded(!expanded)} className="p-4">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white truncate">
              {proposal.url_title || new URL(proposal.url).hostname}
            </p>
            <p className="text-xs text-[#555] truncate mt-0.5">{proposal.url}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleCopy}
              className="text-[#555] hover:text-white transition-colors"
              title="복사"
            >
              {copied ? (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
              )}
            </button>
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`text-[#444] transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>

        {/* Preview */}
        {!expanded && (
          <p className="text-xs text-[#555] leading-relaxed line-clamp-2">{preview}...</p>
        )}

        {/* Date */}
        <p className="text-[10px] text-[#3a3a3a] mt-2">{formatDate(proposal.created_at)}</p>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-white/6 pt-4">
          <pre className="text-xs text-[#bbb] leading-relaxed whitespace-pre-wrap font-mono">
            {proposal.proposal_content}
          </pre>
        </div>
      )}
    </GlassCard>
  );
}
