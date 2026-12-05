import type { Project, ProjectDraft } from "../types";

export type RepositoryMode = "local" | "remote";

export interface ProjectRepository {
  readonly mode: RepositoryMode;
  list(): Promise<Project[]>;
  create(draft: ProjectDraft, adminToken?: string): Promise<Project>;
}
