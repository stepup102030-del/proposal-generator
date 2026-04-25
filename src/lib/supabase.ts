import { createClient } from "@supabase/supabase-js";

function getSupabaseClient(key: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || !key) {
    throw new Error("Supabase 환경변수가 설정되지 않았습니다. .env.local을 확인해주세요.");
  }
  return createClient(url, key);
}

export const supabase = () =>
  getSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "");

export const supabaseAdmin = () =>
  getSupabaseClient(
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    ""
  );
