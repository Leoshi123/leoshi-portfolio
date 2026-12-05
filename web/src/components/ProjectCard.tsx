import type { Project } from "../types";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article className="project-card">
      <div className="project-card__head">
        <span className="chip" data-language={project.language}>
          {project.language}
        </span>
        {project.featured ? <span className="chip chip--featured">Featured</span> : null}
      </div>

      <h3 className="project-card__title">{project.title}</h3>
      <p className="project-card__description">{project.description}</p>

      {project.tags.length > 0 ? (
        <ul className="tag-list" aria-label={`Tags for ${project.title}`}>
          {project.tags.map((tag) => (
            <li key={tag}>#{tag}</li>
          ))}
        </ul>
      ) : null}

      <footer className="project-card__links">
        <a href={project.repoUrl} target="_blank" rel="noreferrer">
          Source code
        </a>
        {project.liveUrl !== null ? (
          <a href={project.liveUrl} target="_blank" rel="noreferrer">
            Live demo
          </a>
        ) : (
          <span className="muted">No live demo</span>
        )}
      </footer>
    </article>
  );
}
