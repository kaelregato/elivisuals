import { v2 as cloudinary } from "cloudinary";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const { id } = await context.params;
  const { data: project } = await supabase
    .from("projects")
    .select("video_public_id,poster_public_id")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (apiSecret) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: apiSecret,
    });

    await Promise.allSettled([
      project?.video_public_id
        ? cloudinary.uploader.destroy(project.video_public_id, { resource_type: "video" })
        : Promise.resolve(),
      project?.poster_public_id
        ? cloudinary.uploader.destroy(project.poster_public_id, { resource_type: "image" })
        : Promise.resolve(),
    ]);
  }

  return NextResponse.json({ ok: true });
}
