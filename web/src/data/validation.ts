import type { ProjectDraft } from "../types";

const MAX_TAGS = 6;
const MAX_TAG_LENGTH = 24;

export type DraftField = "title" | "description" | "repoUrl" | "liveUrl" | "tags";
export type DraftErrors = Partial<Record<DraftField, string>>;

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function trimUrl(value: string): string {
  return value.trim().replace(/\/+$/, "");
}

export function normalizeDraft(draft: ProjectDraft): ProjectDraft {
  const liveUrl = draft.liveUrl?.trim() ?? "";

  return {
    title: draft.title.trim(),
    description: draft.description.trim(),
    repoUrl: trimUrl(draft.repoUrl),
    liveUrl: liveUrl === "" ? null : trimUrl(liveUrl),
    language: draft.language,
    tags: draft.tags
      .map((tag) => tag.trim())
      .filter((tag) => tag !== "")
      .slice(0, MAX_TAGS),
    featured: draft.featured,
  };
}

export function validateDraft(draft: ProjectDraft): DraftErrors {
  const errors: DraftErrors = {};
  const title = draft.title.trim();
  const description = draft.description.trim();

  if (title.length < 3) {
    errors.title = "Title needs at least 3 characters.";
  } else if (title.length > 80) {
    errors.title = "Title must be 80 characters or fewer.";
  }

  if (description.length < 20) {
    errors.description = "Description needs at least 20 characters.";
  } else if (description.length > 600) {
    errors.description = "Description must be 600 characters or fewer.";
  }

  if (!isHttpUrl(draft.repoUrl.trim())) {
    errors.repoUrl = "Enter a valid http(s) repository URL.";
  }

  const liveUrl = draft.liveUrl?.trim() ?? "";
  if (liveUrl !== "" && !isHttpUrl(liveUrl)) {
    errors.liveUrl = "Enter a valid http(s) URL or leave it empty.";
  }

  if (draft.tags.length > MAX_TAGS) {
    errors.tags = `Use ${MAX_TAGS} tags or fewer.`;
  } else if (draft.tags.some((tag) => tag.length > MAX_TAG_LENGTH)) {
    errors.tags = `Each tag must be ${MAX_TAG_LENGTH} characters or fewer.`;
  }

  return errors;
}

export function splitTags(raw: string): string[] {
  return raw
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag !== "")
    .slice(0, MAX_TAGS);
}
