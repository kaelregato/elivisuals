"use client";

import { useEffect, useMemo, useState } from "react";
import type { PortfolioProject, ProjectCategory } from "@/lib/types";

const filters: Array<"All" | ProjectCategory> = ["All", "VSL", "Classic", "Animation"];

export default function PortfolioGallery({ projects }: { projects: PortfolioProject[] }) {
  const [active, setActive] = useState<(typeof filters)[number]>("All");
  const [selected, setSelected] = useState<PortfolioProject | null>(null);

  const visibleProjects = useMemo(
    () => projects.filter((project) => active === "All" || project.category === active),
    [active, projects],
  );

  useEffect(() => {
    if (!selected) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", close);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", close);
      document.body.style.overflow = "";
    };
  }, [selected]);

  return (
    <>
      <div className="portfolio-filters" aria-label="Portfolio categories">
        {filters.map((filter) => (
          <button
            className={active === filter ? "filter-button is-active" : "filter-button"}
            key={filter}
            onClick={() => setActive(filter)}
            type="button"
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="portfolio-grid">
        {visibleProjects.map((project) => (
          <article className={`project-card project-${project.orientation}`} key={project.id}>
            <button
              className="project-preview"
              onClick={() => setSelected(project)}
              type="button"
              aria-label={`Open ${project.title}`}
            >
              {project.video_url ? (
                <video
                  muted
                  playsInline
                  preload="metadata"
                  poster={project.poster_url || undefined}
                  src={`${project.video_url}#t=0.1`}
                />
              ) : (
                <img src={project.poster_url || "/posters/vsl.svg"} alt="" />
              )}
              <span className="preview-shade" />
              <span className="project-category">{project.category}</span>
              <span className="play-button" aria-hidden="true">▶</span>
              {project.is_sample && <span className="sample-badge">Sample slot</span>}
            </button>

            <div className="project-copy">
              <div>
                <p className="eyebrow">{project.client || "E-commerce creative"}</p>
                <h3>{project.title}</h3>
              </div>
              <p>{project.description}</p>
              <div className="tool-list">
                {project.tools.slice(0, 4).map((tool) => (
                  <span key={tool}>{tool}</span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      {selected && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setSelected(null)}>
          <div
            className={`video-modal modal-${selected.orientation}`}
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button className="modal-close" type="button" onClick={() => setSelected(null)}>
              ×
            </button>
            <div className="modal-media">
              {selected.video_url ? (
                <video
                  autoPlay
                  controls
                  playsInline
                  poster={selected.poster_url || undefined}
                  src={selected.video_url}
                />
              ) : (
                <div className="sample-video-state">
                  <img src={selected.poster_url || "/posters/vsl.svg"} alt="" />
                  <div>
                    <strong>Your project will play here.</strong>
                    <span>Open /admin after setup to upload the real video.</span>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-copy">
              <span>{selected.category}</span>
              <h3>{selected.title}</h3>
              <p>{selected.description}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
