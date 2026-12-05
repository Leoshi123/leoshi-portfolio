export const PROJECT_LANGUAGES = [
  "Python",
  "TypeScript",
  "JavaScript",
  "Dart",
  "PHP",
  "HTML",
  "Other",
] as const;

export type ProjectLanguage = (typeof PROJECT_LANGUAGES)[number];

export interface ProjectDraft {
  title: string;
  description: string;
  repoUrl: string;
  liveUrl: string | null;
  language: ProjectLanguage;
  tags: string[];
  featured: boolean;
}

export interface Project extends ProjectDraft {
  id: string;
  createdAt: string;
}

export function isProjectLanguage(value: unknown): value is ProjectLanguage {
  return (
    typeof value === "string" &&
    (PROJECT_LANGUAGES as readonly string[]).includes(value)
  );
}
