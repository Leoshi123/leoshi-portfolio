import seedData from "../../../shared/seed-projects.json";
import type { Project } from "../types";
import { parseProjects } from "./guards";

let cached: Project[] | null = null;

export function seedProjects(): Project[] {
  if (cached === null) {
    cached = parseProjects(seedData);
  }
  return cached.map((project) => ({ ...project, tags: [...project.tags] }));
}
