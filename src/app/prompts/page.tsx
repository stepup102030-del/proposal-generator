"use client";

import { useState, useEffect } from "react";
import PromptEditor from "@/components/PromptEditor";
import GlassCard from "@/components/GlassCard";

interface PromptTemplate {
  id: string;
  name: string;
  content: string;
  is_default: boolean;
  created_at: string;
}

export default function PromptsPage() {
  const [templates, setTemplates] = useState<PromptTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newContent, setNewContent] = useState(
    "당신은 전문 제안서 작성 전문가입니다.\n\n아래 웹사이트 정보를 분석하고 제안서를 작성해주세요.\n\n{{url_content}}"
  );

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/prompts");
      const data = await r.json();
      if (Array.isArray(data)) setTemplates(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const handleSave = async (id: string, name: string, content: string) => {
    await fetch(`/api/prompts/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, content }),
    });
    await loadTemplates();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("이 프롬프트를 삭제하시겠습니까?")) return;
    await fetch(`/api/prompts/${id}`, { method: "DELETE" });
    await loadTemplates();
  };

  const handleSetDefault = async (id: string) => {
    await fetch(`/api/prompts/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_default: true }),
    });
    await loadTemplates();
  };

  const handleCreate = async () => {
    if (!newName.trim() || !newContent.trim()) return;
    await fetch("/api/prompts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName, content: newContent }),
    });
    setNewName("");
    setNewContent("당신은 전문 제안서 작성 전문가입니다.\n\n아래 웹사이트 정보를 분석하고 제안서를 작성해주세요.\n\n{{url_content}}");
    setCreating(false);
    await loadTemplates();
  };

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">프롬프트</h1>
          <p className="text-sm text-[#555] mt-1">
            AI 제안서 생성에 사용할 프롬프트 템플릿을 관리합니다
          </p>
        </div>
        <button
          onClick={() => setCreating(!creating)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium glass hover:bg-white/8 transition-all text-[#888] hover:text-white border-white/10"
        >
          {creating ? (
            "취소"
          ) : (
            <>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              새 템플릿
            </>
          )}
        </button>
      </div>

      {/* Create new */}
      {creating && (
        <GlassCard className="p-5 fade-in">
          <h3 className="text-sm font-medium text-white mb-4">새 프롬프트 템플릿</h3>
          <div className="space-y-3">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="템플릿 이름"
              className="w-full bg-white/4 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-[#444] outline-none focus:border-white/25 transition-all"
            />
            <textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              rows={7}
              placeholder="프롬프트 내용 ({{url_content}}에 스크래핑 내용이 삽입됩니다)"
              className="w-full bg-white/4 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-[#ccc] placeholder-[#444] outline-none focus:border-white/25 font-mono resize-none leading-relaxed transition-all"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setCreating(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-[#555] hover:text-white border border-white/8 hover:border-white/15 transition-all"
              >
                취소
              </button>
              <button
                onClick={handleCreate}
                disabled={!newName.trim()}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/85 text-black hover:bg-white transition-all disabled:opacity-30"
              >
                생성
              </button>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Helper note */}
      <div className="flex items-center gap-2 text-[10px] text-[#444]">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <code className="text-[#555]">{"{{url_content}}"}</code>
        <span>위치에 스크래핑된 웹페이지 내용이 자동 삽입됩니다</span>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-[#444] text-sm">
          <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
          불러오는 중...
        </div>
      )}

      <div className="space-y-3">
        {templates.map((t) => (
          <PromptEditor
            key={t.id}
            template={t}
            onSave={handleSave}
            onDelete={handleDelete}
            onSetDefault={handleSetDefault}
          />
        ))}
      </div>
    </div>
  );
}
