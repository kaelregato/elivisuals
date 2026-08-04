export type ProjectCategory = "VSL" | "Classic" | "Animation";
export type ProjectOrientation = "vertical" | "landscape" | "square";

export type PortfolioProject = {
  id: string;
  title: string;
  slug: string;
  category: ProjectCategory;
  description: string;
  client: string | null;
  video_url: string | null;
  video_public_id: string | null;
  poster_url: string | null;
  poster_public_id: string | null;
  tools: string[];
  featured: boolean;
  orientation: ProjectOrientation;
  sort_order: number;
  is_sample?: boolean;
  created_at?: string;
};

export type PortfolioProfile = {
  id: number;
  full_name: string;
  headline: string;
  about: string;
  email: string;
  phone: string;
  location: string;
  resume_url: string | null;
  resume_public_id: string | null;
  availability: string;
  calendly_url: string;
  linkedin_url: string;
  upwork_url: string;
  github_url: string;
};

export type Inquiry = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  project_type: string;
  budget: string | null;
  message: string;
  status: "new" | "read" | "replied" | "archived";
  created_at: string;
};
