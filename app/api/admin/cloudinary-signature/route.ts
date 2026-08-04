import { v2 as cloudinary } from "cloudinary";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";

const allowedFolders = new Set([
  "eli-portfolio/videos",
  "eli-portfolio/posters",
  "eli-portfolio/resume",
]);

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      { error: "Cloudinary environment variables are missing." },
      { status: 503 },
    );
  }

  const body = (await request.json().catch(() => null)) as { folder?: string } | null;
  const folder = body?.folder || "eli-portfolio/videos";

  if (!allowedFolders.has(folder)) {
    return NextResponse.json({ error: "Invalid upload folder." }, { status: 400 });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = { folder, timestamp };
  const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

  return NextResponse.json({
    signature,
    timestamp,
    folder,
    cloudName,
    apiKey,
  });
}
