import { isProjectLanguage, type Project } from "../types";
import { RepositoryError } from "./errors";

function requiredString(source: Record<string, unknown>, key: string): string {
  const value = source[key];
  if (typeof value !== "string" || value.trim() === "") {
    throw new RepositoryError(`Project payload is missing "${key}".`);
  }
  return value;
}

export function parseProject(input: unknown): Project {
  if (typeof input !== "object" || input === null) {
    throw new RepositoryError("Project payload must be an object.");
  }

  const source = input as Record<string, unknown>;
  const language = source["language"];

  if (!isProjectLanguage(language)) {
    throw new RepositoryError("Project payload has an unsupported language.");
  }

  const tags = source["tags"];
  if (!Array.isArray(tags) || !tags.every((tag) => typeof tag === "string")) {
    throw new RepositoryError("Project payload must contain a list of tags.");
  }

  const liveUrl = source["liveUrl"];
  if (liveUrl !== null && liveUrl !== undefined && typeof liveUrl !== "string") {
    throw new RepositoryError("Project payload has an invalid live URL.");
  }

  return {
    id: requiredString(source, "id"),
    title: requiredString(source, "title"),
    description: requiredString(source, "description"),
    repoUrl: requiredString(source, "repoUrl"),
    liveUrl: typeof liveUrl === "string" && liveUrl.trim() !== "" ? liveUrl : null,
    language,
    tags,
    featured: source["featured"] === true,
    createdAt: requiredString(source, "createdAt"),
  };
}

export function parseProjects(input: unknown): Project[] {
  if (!Array.isArray(input)) {
    throw new RepositoryError("Expected a list of projects.");
  }
  return input.map(parseProject);
}
