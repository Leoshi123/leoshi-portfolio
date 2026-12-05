import type { Project } from "../types";
import { ProjectCard } from "./ProjectCard";

interface ProjectsSectionProps {
  projects: Project[];
  status: "loading" | "ready" | "error";
  error: string | null;
  onRetry: () => void;
}

const SKELETON_KEYS = ["one", "two", "three"];

export function ProjectsSection({ projects, status, error, onRetry }: ProjectsSectionProps) {
  const countLabel =
    status === "ready"
      ? `${projects.length} project${projects.length === 1 ? "" : "s"}`
      : "";

  return (
    <section className="projects container" id="projects" aria-labelledby="projects-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Selected work</p>
          <h2 id="projects-title">Projects</h2>
        </div>
        <p className="section-heading__meta">{countLabel}</p>
      </div>

      {status === "loading" ? (
        <div className="grid" aria-hidden="true">
          {SKELETON_KEYS.map((key) => (
            <div key={key} className="project-card project-card--skeleton" />
          ))}
        </div>
      ) : null}

      {status === "error" ? (
        <div className="state-panel state-panel--error" role="alert">
          <p>{error ?? "The projects could not be loaded."}</p>
          <button className="button button--ghost" type="button" onClick={onRetry}>
            Try again
          </button>
        </div>
      ) : null}

      {status === "ready" && projects.length === 0 ? (
        <div className="state-panel">
          <p>No projects yet. Publish the first one.</p>
        </div>
      ) : null}

      {status === "ready" && projects.length > 0 ? (
        <div className="grid">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
