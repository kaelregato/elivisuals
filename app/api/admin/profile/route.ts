import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const fullName = String(body?.full_name || "").trim();
  const headline = String(body?.headline || "").trim();
  const about = String(body?.about || "").trim();
  const email = String(body?.email || "").trim();

  if (!fullName || !headline || !about || !email) {
    return NextResponse.json(
      { error: "Name, headline, about, and email are required." },
      { status: 400 },
    );
  }

  const record = {
    id: 1,
    full_name: fullName,
    headline,
    about,
    email,
    phone: String(body?.phone || "").trim(),
    location: String(body?.location || "").trim(),
    resume_url: String(body?.resume_url || "").trim() || null,
    resume_public_id: String(body?.resume_public_id || "").trim() || null,
    availability: String(body?.availability || "").trim(),
    calendly_url: String(body?.calendly_url || "").trim(),
    linkedin_url: String(body?.linkedin_url || "").trim(),
    upwork_url: String(body?.upwork_url || "").trim(),
    github_url: String(body?.github_url || "").trim(),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("profile")
    .upsert(record, { onConflict: "id" })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ profile: data });
}
