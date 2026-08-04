import { defaultProfile, sampleProjects } from "@/lib/default-data";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import type { Inquiry, PortfolioProfile, PortfolioProject } from "@/lib/types";

export async function getProjects(): Promise<PortfolioProject[]> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return sampleProjects;

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data?.length) return sampleProjects;
  return data as PortfolioProject[];
}

export async function getProfile(): Promise<PortfolioProfile> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return defaultProfile;

  const { data, error } = await supabase
    .from("profile")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) return defaultProfile;
  return { ...defaultProfile, ...(data as PortfolioProfile) };
}

export async function getInquiries(): Promise<Inquiry[]> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error || !data) return [];
  return data as Inquiry[];
}
