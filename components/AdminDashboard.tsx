"use client";

import { FormEvent, useMemo, useState } from "react";
import type {
  Inquiry,
  PortfolioProfile,
  PortfolioProject,
  ProjectCategory,
  ProjectOrientation,
} from "@/lib/types";

type Tab = "projects" | "profile" | "inquiries";

type UploadResult = {
  secure_url: string;
  public_id: string;
};

const blankProject = {
  title: "",
  category: "VSL" as ProjectCategory,
  client: "",
  description: "",
  tools: "",
  featured: true,
  orientation: "vertical" as ProjectOrientation,
  sort_order: 0,
};

async function uploadToCloudinary(
  file: File,
  resourceType: "video" | "image" | "raw",
  folder: string,
): Promise<UploadResult> {
  const signatureResponse = await fetch("/api/admin/cloudinary-signature", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder }),
  });

  const signatureData = (await signatureResponse.json()) as {
    error?: string;
    signature?: string;
    timestamp?: number;
    folder?: string;
    cloudName?: string;
    apiKey?: string;
  };

  if (!signatureResponse.ok) {
    throw new Error(signatureData.error || "Unable to authorize the upload.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", signatureData.apiKey || "");
  formData.append("timestamp", String(signatureData.timestamp));
  formData.append("signature", signatureData.signature || "");
  formData.append("folder", signatureData.folder || folder);

  const uploadResponse = await fetch(
    `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/${resourceType}/upload`,
    { method: "POST", body: formData },
  );
  const uploadData = (await uploadResponse.json()) as UploadResult & { error?: { message?: string } };

  if (!uploadResponse.ok || !uploadData.secure_url) {
    throw new Error(uploadData.error?.message || "Cloudinary upload failed.");
  }

  return uploadData;
}

export default function AdminDashboard({
  initialProjects,
  initialProfile,
  initialInquiries,
}: {
  initialProjects: PortfolioProject[];
  initialProfile: PortfolioProfile;
  initialInquiries: Inquiry[];
}) {
  const [tab, setTab] = useState<Tab>("projects");
  const [projects, setProjects] = useState(initialProjects.filter((item) => !item.is_sample));
  const [profile, setProfile] = useState(initialProfile);
  const [inquiries] = useState(initialInquiries);
  const [projectForm, setProjectForm] = useState(blankProject);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const newInquiryCount = useMemo(
    () => inquiries.filter((inquiry) => inquiry.status === "new").length,
    [inquiries],
  );

  function updateProject<K extends keyof typeof projectForm>(key: K, value: (typeof projectForm)[K]) {
    setProjectForm((current) => ({ ...current, [key]: value }));
  }

  function updateProfile<K extends keyof PortfolioProfile>(key: K, value: PortfolioProfile[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
  }

  async function addProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!videoFile) {
      setNotice({ type: "error", text: "Select a video file before publishing." });
      return;
    }

    setBusy(true);
    setNotice(null);

    try {
      const video = await uploadToCloudinary(videoFile, "video", "eli-portfolio/videos");
      const poster = posterFile
        ? await uploadToCloudinary(posterFile, "image", "eli-portfolio/posters")
        : null;

      const response = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...projectForm,
          tools: projectForm.tools.split(",").map((item) => item.trim()).filter(Boolean),
          video_url: video.secure_url,
          video_public_id: video.public_id,
          poster_url: poster?.secure_url || null,
          poster_public_id: poster?.public_id || null,
        }),
      });

      const data = (await response.json()) as { project?: PortfolioProject; error?: string };
      if (!response.ok || !data.project) throw new Error(data.error || "Unable to save the project.");

      setProjects((current) => [data.project as PortfolioProject, ...current]);
      setProjectForm(blankProject);
      setVideoFile(null);
      setPosterFile(null);
      const form = event.currentTarget;
      form.reset();
      setNotice({ type: "success", text: "Project uploaded and published." });
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Unable to upload the project.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function removeProject(project: PortfolioProject) {
    const confirmed = window.confirm(`Delete “${project.title}” from the portfolio?`);
    if (!confirmed) return;

    setBusy(true);
    setNotice(null);
    try {
      const response = await fetch(`/api/admin/projects/${project.id}`, { method: "DELETE" });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Unable to delete the project.");
      setProjects((current) => current.filter((item) => item.id !== project.id));
      setNotice({ type: "success", text: "Project deleted." });
    } catch (error) {
      setNotice({ type: "error", text: error instanceof Error ? error.message : "Delete failed." });
    } finally {
      setBusy(false);
    }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice(null);

    try {
      let nextProfile = { ...profile };
      if (resumeFile) {
        const resume = await uploadToCloudinary(resumeFile, "raw", "eli-portfolio/resume");
        nextProfile = {
          ...nextProfile,
          resume_url: resume.secure_url,
          resume_public_id: resume.public_id,
        };
      }

      const response = await fetch("/api/admin/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextProfile),
      });
      const data = (await response.json()) as { profile?: PortfolioProfile; error?: string };
      if (!response.ok || !data.profile) throw new Error(data.error || "Unable to save your profile.");

      setProfile(data.profile);
      setResumeFile(null);
      setNotice({ type: "success", text: "Profile and contact details updated." });
    } catch (error) {
      setNotice({ type: "error", text: error instanceof Error ? error.message : "Update failed." });
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.reload();
  }

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <a className="logo" href="/">ELI<span>VISUALS</span></a>
        <p className="admin-caption">Portfolio dashboard</p>
        <nav>
          <button className={tab === "projects" ? "is-active" : ""} onClick={() => setTab("projects")}>
            Projects <span>{projects.length}</span>
          </button>
          <button className={tab === "profile" ? "is-active" : ""} onClick={() => setTab("profile")}>
            Profile & resume
          </button>
          <button className={tab === "inquiries" ? "is-active" : ""} onClick={() => setTab("inquiries")}>
            Inquiries {newInquiryCount > 0 && <span>{newInquiryCount}</span>}
          </button>
        </nav>
        <div className="admin-sidebar-actions">
          <a href="/" target="_blank">View live portfolio ↗</a>
          <button onClick={logout}>Sign out</button>
        </div>
      </aside>

      <section className="admin-content">
        <header className="admin-header">
          <div>
            <p className="eyebrow">Content management</p>
            <h1>{tab === "projects" ? "Portfolio projects" : tab === "profile" ? "Profile and resume" : "Client inquiries"}</h1>
          </div>
          <span className="admin-status"><i /> Website connected</span>
        </header>

        {notice && <div className={`admin-notice ${notice.type}`}>{notice.text}</div>}

        {tab === "projects" && (
          <div className="admin-columns">
            <form className="admin-card admin-form" onSubmit={addProject}>
              <div className="admin-card-heading">
                <div>
                  <p className="eyebrow">New work</p>
                  <h2>Upload a project</h2>
                </div>
                <span>MP4, MOV or WebM</span>
              </div>

              <label>
                Project title
                <input required value={projectForm.title} onChange={(event) => updateProject("title", event.target.value)} />
              </label>

              <div className="form-row">
                <label>
                  Category
                  <select value={projectForm.category} onChange={(event) => updateProject("category", event.target.value as ProjectCategory)}>
                    <option>VSL</option>
                    <option>Classic</option>
                    <option>Animation</option>
                  </select>
                </label>
                <label>
                  Video format
                  <select value={projectForm.orientation} onChange={(event) => updateProject("orientation", event.target.value as ProjectOrientation)}>
                    <option value="vertical">Vertical 9:16</option>
                    <option value="landscape">Landscape 16:9</option>
                    <option value="square">Square 1:1</option>
                  </select>
                </label>
              </div>

              <label>
                Client or brand
                <input value={projectForm.client} onChange={(event) => updateProject("client", event.target.value)} placeholder="Optional" />
              </label>

              <label>
                Short project description
                <textarea required rows={4} value={projectForm.description} onChange={(event) => updateProject("description", event.target.value)} />
              </label>

              <label>
                Tools and services
                <input value={projectForm.tools} onChange={(event) => updateProject("tools", event.target.value)} placeholder="VEO, CapCut, Premiere Pro, B-roll" />
                <small>Separate each item with a comma.</small>
              </label>

              <div className="upload-field">
                <span>Video file *</span>
                <input required accept="video/mp4,video/quicktime,video/webm" type="file" onChange={(event) => setVideoFile(event.target.files?.[0] || null)} />
              </div>

              <div className="upload-field">
                <span>Poster or thumbnail</span>
                <input accept="image/jpeg,image/png,image/webp" type="file" onChange={(event) => setPosterFile(event.target.files?.[0] || null)} />
              </div>

              <label className="check-row">
                <input checked={projectForm.featured} type="checkbox" onChange={(event) => updateProject("featured", event.target.checked)} />
                Feature this project near the top
              </label>

              <button className="button button-primary" disabled={busy} type="submit">
                {busy ? "Uploading…" : "Upload and publish"}
              </button>
            </form>

            <div className="admin-card">
              <div className="admin-card-heading">
                <div>
                  <p className="eyebrow">Published</p>
                  <h2>Your projects</h2>
                </div>
              </div>

              <div className="admin-project-list">
                {projects.length === 0 ? (
                  <div className="empty-state">
                    <strong>No real projects uploaded yet.</strong>
                    <span>The public page is currently showing three clearly marked sample slots.</span>
                  </div>
                ) : (
                  projects.map((project) => (
                    <article key={project.id}>
                      <div className="admin-thumb">
                        {project.poster_url ? <img src={project.poster_url} alt="" /> : <video muted src={`${project.video_url}#t=0.1`} />}
                      </div>
                      <div>
                        <span>{project.category}</span>
                        <strong>{project.title}</strong>
                        <small>{project.client || "No client listed"}</small>
                      </div>
                      <button disabled={busy} onClick={() => removeProject(project)} type="button">Delete</button>
                    </article>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {tab === "profile" && (
          <form className="admin-card admin-form profile-form" onSubmit={saveProfile}>
            <div className="admin-card-heading">
              <div>
                <p className="eyebrow">Public information</p>
                <h2>Edit your profile</h2>
              </div>
            </div>

            <div className="form-row">
              <label>
                Display name
                <input required value={profile.full_name} onChange={(event) => updateProfile("full_name", event.target.value)} />
              </label>
              <label>
                Public email
                <input required type="email" value={profile.email} onChange={(event) => updateProfile("email", event.target.value)} />
              </label>
            </div>

            <label>
              Headline
              <input required value={profile.headline} onChange={(event) => updateProfile("headline", event.target.value)} />
            </label>

            <label>
              About you
              <textarea required rows={6} value={profile.about} onChange={(event) => updateProfile("about", event.target.value)} />
            </label>

            <div className="form-row">
              <label>
                Phone or WhatsApp
                <input value={profile.phone} onChange={(event) => updateProfile("phone", event.target.value)} />
              </label>
              <label>
                Location
                <input value={profile.location} onChange={(event) => updateProfile("location", event.target.value)} />
              </label>
            </div>

            <label>
              Availability message
              <input value={profile.availability} onChange={(event) => updateProfile("availability", event.target.value)} />
            </label>

            <div className="form-row">
              <label>
                GitHub URL
                <input type="url" value={profile.github_url} onChange={(event) => updateProfile("github_url", event.target.value)} />
              </label>
              <label>
                LinkedIn URL
                <input type="url" value={profile.linkedin_url} onChange={(event) => updateProfile("linkedin_url", event.target.value)} />
              </label>
            </div>

            <div className="form-row">
              <label>
                Upwork URL
                <input type="url" value={profile.upwork_url} onChange={(event) => updateProfile("upwork_url", event.target.value)} />
              </label>
              <label>
                Calendly URL
                <input type="url" value={profile.calendly_url} onChange={(event) => updateProfile("calendly_url", event.target.value)} />
              </label>
            </div>

            <div className="upload-field">
              <span>Upload or replace resume (PDF)</span>
              <input accept="application/pdf" type="file" onChange={(event) => setResumeFile(event.target.files?.[0] || null)} />
              {profile.resume_url && <a href={profile.resume_url} target="_blank">View current resume ↗</a>}
            </div>

            <button className="button button-primary" disabled={busy} type="submit">
              {busy ? "Saving…" : "Save profile"}
            </button>
          </form>
        )}

        {tab === "inquiries" && (
          <div className="admin-card">
            <div className="admin-card-heading">
              <div>
                <p className="eyebrow">Contact form backup</p>
                <h2>Recent inquiries</h2>
              </div>
              <span>{inquiries.length} total</span>
            </div>

            <div className="inquiry-list">
              {inquiries.length === 0 ? (
                <div className="empty-state">
                  <strong>No inquiries yet.</strong>
                  <span>Messages submitted through the website will appear here and be sent to your email.</span>
                </div>
              ) : (
                inquiries.map((inquiry) => (
                  <article key={inquiry.id}>
                    <header>
                      <div>
                        <span>{inquiry.project_type}</span>
                        <h3>{inquiry.name}</h3>
                        <a href={`mailto:${inquiry.email}`}>{inquiry.email}</a>
                      </div>
                      <time>{new Date(inquiry.created_at).toLocaleString()}</time>
                    </header>
                    <div className="inquiry-meta">
                      {inquiry.company && <span>Company: {inquiry.company}</span>}
                      {inquiry.budget && <span>Budget: {inquiry.budget}</span>}
                    </div>
                    <p>{inquiry.message}</p>
                    <a className="button button-secondary" href={`mailto:${inquiry.email}?subject=Re: ${encodeURIComponent(inquiry.project_type)}`}>Reply by email</a>
                  </article>
                ))
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
