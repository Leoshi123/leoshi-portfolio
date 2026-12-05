import { site } from "../config";

interface HeroProps {
  projectCount: number;
}

export function Hero({ projectCount }: HeroProps) {
  return (
    <section className="hero container" id="top">
      <div className="hero__content">
        <p className="eyebrow">
          <span className="status-dot" aria-hidden="true" />
          Open to new projects
        </p>

        <h1 className="hero__title">
          Building tools that make <span className="accent">developers faster</span>.
        </h1>

        <p className="hero__lead">{site.bio}</p>

        <div className="hero__actions">
          <a className="button button--primary" href="#projects">
            View projects
          </a>
          <a
            className="button button--ghost"
            href={site.githubUrl}
            target="_blank"
            rel="noreferrer"
          >
            GitHub profile
          </a>
        </div>

        <dl className="hero__stats">
          <div>
            <dt>Projects</dt>
            <dd>{projectCount}</dd>
          </div>
          <div>
            <dt>Stack</dt>
            <dd>Python · React · TypeScript</dd>
          </div>
          <div>
            <dt>Focus</dt>
            <dd>Developer tooling</dd>
          </div>
        </dl>
      </div>

      <div className="hero__portrait">
        <img
          src={site.photoUrl}
          alt={`Portrait of ${site.name}`}
          width={280}
          height={280}
          loading="eager"
        />
        <span className="hero__portrait-tag">{site.handle}</span>
      </div>
    </section>
  );
}
