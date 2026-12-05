import { useEffect, useRef, useState, type FormEvent } from "react";
import type { RepositoryMode } from "../data/projectRepository";
import {
  splitTags,
  validateDraft,
  type DraftErrors,
} from "../data/validation";
import { PROJECT_LANGUAGES, type ProjectDraft, type ProjectLanguage } from "../types";

interface PublishDialogProps {
  open: boolean;
  mode: RepositoryMode;
  onClose: () => void;
  onPublish: (draft: ProjectDraft, adminToken?: string) => Promise<void>;
}

interface FormState {
  title: string;
  description: string;
  repoUrl: string;
  liveUrl: string;
  language: ProjectLanguage;
  tags: string;
  featured: boolean;
  adminToken: string;
}

const EMPTY_FORM: FormState = {
  title: "",
  description: "",
  repoUrl: "",
  liveUrl: "",
  language: "TypeScript",
  tags: "",
  featured: false,
  adminToken: "",
};

const MODE_NOTE: Record<RepositoryMode, string> = {
  local:
    "Demo mode: this project is saved in your browser only. Point VITE_API_URL at the FastAPI service to share projects with everyone.",
  remote:
    "This project is sent to the FastAPI service and becomes visible to every visitor.",
};

export function PublishDialog({ open, mode, onClose, onPublish }: PublishDialogProps) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    setForm(EMPTY_FORM);
    setErrors({});
    setFormError(null);
    titleRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]): void => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();

    const liveUrl = form.liveUrl.trim();
    const draft: ProjectDraft = {
      title: form.title,
      description: form.description,
      repoUrl: form.repoUrl,
      liveUrl: liveUrl === "" ? null : liveUrl,
      language: form.language,
      tags: splitTags(form.tags),
      featured: form.featured,
    };

    const nextErrors = validateDraft(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    setFormError(null);

    try {
      const token = form.adminToken.trim();
      await onPublish(draft, token === "" ? undefined : token);
      setForm(EMPTY_FORM);
    } catch (cause) {
      setFormError(
        cause instanceof Error ? cause.message : "Something went wrong while publishing.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="publish-title">
        <div className="dialog__header">
          <div>
            <p className="eyebrow">Add to the catalogue</p>
            <h2 id="publish-title">Publish a project</h2>
          </div>
          <button
            className="dialog__close"
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
          >
            ×
          </button>
        </div>

        <p className="form-note">{MODE_NOTE[mode]}</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="field field--full">
              <label htmlFor="project-title">Title</label>
              <input
                id="project-title"
                ref={titleRef}
                value={form.title}
                onChange={(event) => updateField("title", event.target.value)}
                maxLength={80}
                aria-invalid={errors.title !== undefined}
                aria-describedby={errors.title !== undefined ? "project-title-error" : undefined}
                placeholder="AIGatekeeper"
              />
              {errors.title !== undefined ? (
                <p className="field__error" id="project-title-error">
                  {errors.title}
                </p>
              ) : null}
            </div>

            <div className="field field--full">
              <label htmlFor="project-description">Description</label>
              <textarea
                id="project-description"
                value={form.description}
                onChange={(event) => updateField("description", event.target.value)}
                maxLength={600}
                aria-invalid={errors.description !== undefined}
                aria-describedby={
                  errors.description !== undefined ? "project-description-error" : undefined
                }
                placeholder="What the project does and why it matters."
              />
              {errors.description !== undefined ? (
                <p className="field__error" id="project-description-error">
                  {errors.description}
                </p>
              ) : null}
            </div>

            <div className="field field--full">
              <label htmlFor="project-repo">Repository URL</label>
              <input
                id="project-repo"
                value={form.repoUrl}
                onChange={(event) => updateField("repoUrl", event.target.value)}
                inputMode="url"
                aria-invalid={errors.repoUrl !== undefined}
                aria-describedby={errors.repoUrl !== undefined ? "project-repo-error" : undefined}
                placeholder="https://github.com/Leoshi123/project"
              />
              {errors.repoUrl !== undefined ? (
                <p className="field__error" id="project-repo-error">
                  {errors.repoUrl}
                </p>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="project-live">Live demo URL (optional)</label>
              <input
                id="project-live"
                value={form.liveUrl}
                onChange={(event) => updateField("liveUrl", event.target.value)}
                inputMode="url"
                aria-invalid={errors.liveUrl !== undefined}
                aria-describedby={errors.liveUrl !== undefined ? "project-live-error" : undefined}
                placeholder="https://example.com"
              />
              {errors.liveUrl !== undefined ? (
                <p className="field__error" id="project-live-error">
                  {errors.liveUrl}
                </p>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="project-language">Main language</label>
              <select
                id="project-language"
                value={form.language}
                onChange={(event) =>
                  updateField("language", event.target.value as ProjectLanguage)
                }
              >
                {PROJECT_LANGUAGES.map((language) => (
                  <option key={language} value={language}>
                    {language}
                  </option>
                ))}
              </select>
            </div>

            <div className="field field--full">
              <label htmlFor="project-tags">Tags</label>
              <input
                id="project-tags"
                value={form.tags}
                onChange={(event) => updateField("tags", event.target.value)}
                aria-invalid={errors.tags !== undefined}
                aria-describedby={errors.tags !== undefined ? "project-tags-error" : undefined}
                placeholder="security, ai, cli"
              />
              <p className="field__hint">Comma-separated, up to 6 tags.</p>
              {errors.tags !== undefined ? (
                <p className="field__error" id="project-tags-error">
                  {errors.tags}
                </p>
              ) : null}
            </div>

            {mode === "remote" ? (
              <div className="field field--full">
                <label htmlFor="project-token">Admin token</label>
                <input
                  id="project-token"
                  type="password"
                  value={form.adminToken}
                  onChange={(event) => updateField("adminToken", event.target.value)}
                  autoComplete="off"
                  placeholder="Server ADMIN_TOKEN"
                />
                <p className="field__hint">
                  Never stored by the site. It is sent only with this request.
                </p>
              </div>
            ) : null}

            <label className="checkbox field--full">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(event) => updateField("featured", event.target.checked)}
              />
              Feature this project at the top of the grid
            </label>
          </div>

          {formError !== null ? (
            <p className="form-error" role="alert">
              {formError}
            </p>
          ) : null}

          <div className="dialog__footer">
            <button className="button button--ghost" type="button" onClick={onClose}>
              Cancel
            </button>
            <button className="button button--primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Publishing…" : "Publish project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
