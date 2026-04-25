import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = supabaseAdmin();
  const { data, error } = await db
    .from("proposals")
    .select("id, url, url_title, proposal_content, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  return Response.json(data);
}

export async function POST(req: NextRequest) {
  const { url, url_title, proposal_content, prompt_template_id } = await req.json();

  if (!url || !proposal_content) {
    return new Response(JSON.stringify({ error: "필수 필드 누락" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const db = supabaseAdmin();
  const { data, error } = await db
    .from("proposals")
    .insert({
      url,
      url_title: url_title ?? null,
      proposal_content,
      prompt_template_id: prompt_template_id ?? null,
    })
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
