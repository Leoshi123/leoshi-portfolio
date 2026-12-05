import { site } from "../config";
import type { RepositoryMode } from "../data/projectRepository";

interface HeaderProps {
  mode: RepositoryMode;
  onPublish: () => void;
}

const MODE_LABEL: Record<RepositoryMode, string> = {
  local: "Demo mode",
  remote: "API connected",
};

const MODE_HINT: Record<RepositoryMode, string> = {
  local: "Projects are stored in this browser only.",
  remote: "Projects are stored by the FastAPI service.",
};

export function Header({ mode, onPublish }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <a className="brand" href="#top" aria-label={`${site.name} home`}>
          <span className="brand__mark" aria-hidden="true">
            {"</>"}
          </span>
          <span className="brand__text">{site.name}</span>
        </a>

        <div className="site-header__actions">
          <span className={`mode-badge mode-badge--${mode}`} title={MODE_HINT[mode]}>
            {MODE_LABEL[mode]}
          </span>
          <a
            className="button button--ghost"
            href={site.githubUrl}
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          <button className="button button--primary" type="button" onClick={onPublish}>
            Publish project
          </button>
        </div>
      </div>
    </header>
  );
}
