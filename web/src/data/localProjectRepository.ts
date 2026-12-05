import type { Project, ProjectDraft } from "../types";
import { RepositoryError } from "./errors";
import { parseProjects } from "./guards";
import type { ProjectRepository, RepositoryMode } from "./projectRepository";
import { seedProjects } from "./seed";
import { normalizeDraft } from "./validation";

const STORAGE_KEY = "leoshi-portfolio/projects/v1";

function createId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Demo repository: the catalogue and every published project live in this
 * browser only. It keeps the static deployment fully usable without a server.
 */
export class LocalProjectRepository implements ProjectRepository {
  readonly mode: RepositoryMode = "local";

  async list(): Promise<Project[]> {
    const stored = this.read();
    if (stored !== null) {
      return stored;
    }

    const seeds = seedProjects();
    this.write(seeds);
    return seeds;
  }

  async create(draft: ProjectDraft): Promise<Project> {
    const project: Project = {
      ...normalizeDraft(draft),
      id: createId(),
      createdAt: new Date().toISOString(),
    };

    this.write([project, ...(this.read() ?? seedProjects())]);
    return project;
  }

  private read(): Project[] | null {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        return null;
      }
      return parseProjects(JSON.parse(raw));
    } catch (cause) {
      // Corrupted or unreadable storage is not fatal: fall back to the seeds.
      console.warn("Ignoring unreadable local project storage.", cause);
      return null;
    }
  }

  private write(projects: Project[]): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch (cause) {
      throw new RepositoryError(
        "Could not save projects in this browser. Storage may be full or disabled.",
        { cause },
      );
    }
  }
}
