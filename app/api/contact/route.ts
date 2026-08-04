import { NextResponse } from "next/server";
import { Resend } from "resend";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { escapeHtml } from "@/lib/utils";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;

  const name = String(body?.name || "").trim().slice(0, 100);
  const email = String(body?.email || "").trim().slice(0, 200);
  const company = String(body?.company || "").trim().slice(0, 150);
  const projectType = String(body?.project_type || "General inquiry").trim().slice(0, 100);
  const budget = String(body?.budget || "").trim().slice(0, 100);
  const message = String(body?.message || "").trim().slice(0, 5000);
  const website = String(body?.website || "").trim();

  if (website) return NextResponse.json({ ok: true });

  if (!name || !emailPattern.test(email) || message.length < 10) {
    return NextResponse.json(
      { error: "Please provide your name, a valid email, and a detailed message." },
      { status: 400 },
    );
  }

  const supabase = getSupabaseAdmin();
  if (supabase) {
    await supabase.from("inquiries").insert({
      name,
      email,
      company: company || null,
      project_type: projectType,
      budget: budget || null,
      message,
      status: "new",
    });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const to = process.env.CONTACT_EMAIL;

  if (!apiKey || !from || !to) {
    return NextResponse.json(
      {
        error:
          "Your inquiry was saved, but email delivery is not configured yet. Add the Resend environment variables.",
      },
      { status: 503 },
    );
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to,
    replyTo: email,
    subject: `Portfolio inquiry: ${projectType} — ${name}`,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#111;max-width:680px;margin:auto">
        <h2>New portfolio inquiry</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Company:</strong> ${escapeHtml(company || "Not provided")}</p>
        <p><strong>Project type:</strong> ${escapeHtml(projectType)}</p>
        <p><strong>Budget:</strong> ${escapeHtml(budget || "Not provided")}</p>
        <hr style="border:none;border-top:1px solid #ddd;margin:24px 0" />
        <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
      </div>
    `,
  });

  if (error) {
    return NextResponse.json(
      { error: "The inquiry was saved, but the email could not be delivered." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
