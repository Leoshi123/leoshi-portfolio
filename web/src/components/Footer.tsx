import { site } from "../config";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <p>
          © {new Date().getFullYear()} {site.name}. Built with React, TypeScript and
          FastAPI.
        </p>
        <a href={site.githubUrl} target="_blank" rel="noreferrer">
          github.com/Leoshi123
        </a>
      </div>
    </footer>
  );
}
