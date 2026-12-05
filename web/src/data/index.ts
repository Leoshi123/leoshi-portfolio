import { apiBaseUrl } from "../config";
import { HttpProjectRepository } from "./httpProjectRepository";
import { LocalProjectRepository } from "./localProjectRepository";
import type { ProjectRepository } from "./projectRepository";

export function createProjectRepository(): ProjectRepository {
  return apiBaseUrl === ""
    ? new LocalProjectRepository()
    : new HttpProjectRepository(apiBaseUrl);
}
