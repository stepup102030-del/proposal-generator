import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { DEFAULT_PROMPT_TEMPLATE } from "@/lib/openrouter";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = supabaseAdmin();
  const { data, error } = await db
    .from("prompt_templates")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!data || data.length === 0) {
    const { data: seeded, error: seedErr } = await db
      .from("prompt_templates")
      .insert({ name: "기본 제안서", content: DEFAULT_PROMPT_TEMPLATE, is_default: true })
      .select();

    if (seedErr) {
      return new Response(JSON.stringify({ error: seedErr.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    return Response.json(seeded);
  }

  return Response.json(data);
}

export async function POST(req: NextRequest) {
  const { name, content } = await req.json();

  if (!name || !content) {
    return new Response(JSON.stringify({ error: "name과 content가 필요합니다" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const db = supabaseAdmin();
  const { data, error } = await db
    .from("prompt_templates")
    .insert({ name, content, is_default: false })
    .select()
    .single();

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  return Response.json(data, { status: 201 });
}
