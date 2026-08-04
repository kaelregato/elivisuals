import AdminDashboard from "@/components/AdminDashboard";
import AdminLogin from "@/components/AdminLogin";
import { isAdmin } from "@/lib/auth";
import { getInquiries, getProfile, getProjects } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdmin();
  if (!authenticated) return <AdminLogin />;

  const [projects, profile, inquiries] = await Promise.all([
    getProjects(),
    getProfile(),
    getInquiries(),
  ]);

  return (
    <AdminDashboard
      initialProjects={projects}
      initialProfile={profile}
      initialInquiries={inquiries}
    />
  );
}
