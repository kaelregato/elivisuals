import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import type { ProjectCategory, ProjectOrientation } from "@/lib/types";
import { slugify } from "@/lib/utils";

const categories: ProjectCategory[] = ["VSL", "Classic", "Animation"];
const orientations: ProjectOrientation[] = ["vertical", "landscape", "square"];

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 },
    );
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const title = String(body?.title || "").trim();
  const category = String(body?.category || "") as ProjectCategory;
  const description = String(body?.description || "").trim();
  const orientation = String(body?.orientation || "vertical") as ProjectOrientation;
  const videoUrl = String(body?.video_url || "").trim();

  if (!title || !description || !categories.includes(category)) {
    return NextResponse.json(
      { error: "Title, category, and description are required." },
      { status: 400 },
    );
  }

  if (!videoUrl) {
    return NextResponse.json({ error: "Upload a video first." }, { status: 400 });
  }

  if (!orientations.includes(orientation)) {
    return NextResponse.json({ error: "Invalid orientation." }, { status: 400 });
  }

  const tools = Array.isArray(body?.tools)
    ? body.tools.map(String).map((item) => item.trim()).filter(Boolean).slice(0, 12)
    : [];

  const record = {
    title,
    slug: `${slugify(title)}-${Date.now().toString().slice(-6)}`,
    category,
    description,
    client: String(body?.client || "").trim() || null,
    video_url: videoUrl,
    video_public_id: String(body?.video_public_id || "").trim() || null,
    poster_url: String(body?.poster_url || "").trim() || null,
    poster_public_id: String(body?.poster_public_id || "").trim() || null,
    tools,
    featured: Boolean(body?.featured),
    orientation,
    sort_order: Number(body?.sort_order) || 0,
  };

  const { data, error } = await supabase
    .from("projects")
    .insert(record)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ project: data }, { status: 201 });
}
