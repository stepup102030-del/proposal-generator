-- AI 제안서 생성기 Supabase 스키마
-- Supabase 대시보드 > SQL Editor에서 실행하세요

-- 프롬프트 템플릿 테이블
CREATE TABLE IF NOT EXISTS prompt_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  content TEXT NOT NULL,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 생성된 제안서 테이블
CREATE TABLE IF NOT EXISTS proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  url TEXT NOT NULL,
  url_title TEXT,
  proposal_content TEXT NOT NULL,
  prompt_template_id UUID REFERENCES prompt_templates(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS 비활성화 (인증 없이 사용)
ALTER TABLE prompt_templates DISABLE ROW LEVEL SECURITY;
ALTER TABLE proposals DISABLE ROW LEVEL SECURITY;

-- 기본 프롬프트 템플릿 삽입
INSERT INTO prompt_templates (name, content, is_default)
VALUES (
  '기본 제안서',
  '당신은 전문 제안서 작성 전문가입니다.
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

전문적이고 설득력 있는 한국어 제안서를 작성해주세요.',
  true
)
ON CONFLICT DO NOTHING;
