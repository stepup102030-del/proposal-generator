"use client";

import { useState, useEffect } from "react";
import ProposalCard from "@/components/ProposalCard";

interface Proposal {
  id: string;
  url: string;
  url_title: string | null;
  proposal_content: string;
  created_at: string;
}

export default function HistoryPage() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/proposals")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setProposals(data);
        else setError("데이터를 불러올 수 없습니다");
      })
      .catch(() => setError("서버에 연결할 수 없습니다"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">히스토리</h1>
          <p className="text-sm text-[#555] mt-1">
            저장된 제안서 목록
          </p>
        </div>
        {proposals.length > 0 && (
          <span className="text-xs text-[#444] glass rounded-full px-3 py-1">
            {proposals.length}개
          </span>
        )}
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-[#444] text-sm">
          <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
          불러오는 중...
        </div>
      )}

      {error && (
        <div className="glass rounded-xl px-4 py-3 border border-red-500/20">
          <p className="text-xs text-red-400">{error}</p>
        </div>
      )}

      {!loading && !error && proposals.length === 0 && (
        <div className="glass rounded-2xl p-12 text-center">
          <svg className="mx-auto mb-3 text-[#333]" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <p className="text-sm text-[#555]">아직 저장된 제안서가 없습니다</p>
          <p className="text-xs text-[#3a3a3a] mt-1">제안서를 생성하고 저장해 보세요</p>
        </div>
      )}

      <div className="space-y-3">
        {proposals.map((p) => (
          <ProposalCard key={p.id} proposal={p} />
        ))}
      </div>
    </div>
  );
}
