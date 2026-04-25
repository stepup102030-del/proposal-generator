import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const { name, content, is_default } = body;

  const db = supabaseAdmin();

  if (is_default === true) {
    await db
      .from("prompt_templates")
      .update({ is_default: false })
      .neq("id", id);
  }

  const update: Record<string, unknown> = {};
  if (name !== undefined) update.name = name;
  if (content !== undefined) update.content = content;
  if (is_default !== undefined) update.is_default = is_default;

  const { data, error } = await db
    .from("prompt_templates")
    .update(update)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  return Response.json(data);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const db = supabaseAdmin();
  const { error } = await db
    .from("prompt_templates")
    .delete()
    .eq("id", id);

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(null, { status: 204 });
}
