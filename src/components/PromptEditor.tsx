"use client";

import { useState } from "react";
import GlassCard from "./GlassCard";

interface PromptTemplate {
  id: string;
  name: string;
  content: string;
  is_default: boolean;
  created_at: string;
}

interface PromptEditorProps {
  template: PromptTemplate;
  onSave: (id: string, name: string, content: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onSetDefault: (id: string) => Promise<void>;
}

export default function PromptEditor({ template, onSave, onDelete, onSetDefault }: PromptEditorProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(template.name);
  const [content, setContent] = useState(template.content);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(template.id, name, content);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setName(template.name);
    setContent(template.content);
    setEditing(false);
  };

  return (
    <GlassCard className="overflow-hidden">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {template.is_default && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border border-white/15 text-[#888] shrink-0">
                기본
              </span>
            )}
            {editing ? (
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="flex-1 bg-white/6 border border-white/15 rounded-lg px-2.5 py-1 text-sm text-white outline-none focus:border-white/30"
              />
            ) : (
              <span className="text-sm font-medium text-white truncate">{template.name}</span>
            )}
          </div>

          <div className="flex items-center gap-1.5 ml-3 shrink-0">
            {!template.is_default && !editing && (
              <button
                onClick={() => onSetDefault(template.id)}
                className="text-[10px] text-[#555] hover:text-[#999] transition-colors px-2 py-1 rounded border border-white/8 hover:border-white/15"
              >
                기본 설정
              </button>
            )}
            {editing ? (
              <>
                <button
                  onClick={handleCancel}
                  className="text-[10px] text-[#555] hover:text-white transition-colors px-2 py-1 rounded border border-white/8"
                >
                  취소
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="text-[10px] text-black bg-white/85 hover:bg-white transition-colors px-2 py-1 rounded disabled:opacity-50 font-medium"
                >
                  {saving ? "저장 중..." : "저장"}
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setEditing(true)}
                  className="text-[#555] hover:text-white transition-colors"
                  title="편집"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>
                <button
                  onClick={() => onDelete(template.id)}
                  className="text-[#555] hover:text-red-400 transition-colors"
                  title="삭제"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                  </svg>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Content */}
        {editing ? (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={6}
            className="w-full bg-white/4 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-[#ccc] outline-none focus:border-white/20 font-mono resize-none leading-relaxed"
            placeholder="프롬프트 내용을 입력하세요. {{url_content}} 위치에 스크래핑된 내용이 삽입됩니다."
          />
        ) : (
          <p className="text-xs text-[#555] leading-relaxed line-clamp-3 font-mono">
            {template.content}
          </p>
        )}

        {!editing && (
          <p className="text-[10px] text-[#3a3a3a] mt-2">
            <code className="text-[#555]">{"{{url_content}}"}</code>로 스크래핑 내용 삽입
          </p>
        )}
      </div>
    </GlassCard>
  );
}
