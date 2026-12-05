import { useCallback, useEffect, useMemo, useState } from "react";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { ProjectsSection } from "./components/ProjectsSection";
import { PublishDialog } from "./components/PublishDialog";
import { createProjectRepository } from "./data";
import { useProjects } from "./hooks/useProjects";
import type { ProjectDraft } from "./types";

const TOAST_DURATION_MS = 4200;

export function App() {
  const repository = useMemo(createProjectRepository, []);
  const { projects, status, error, reload, createProject } = useProjects(repository);

  const [isPublishOpen, setPublishOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (toast === null) {
      return;
    }
    const timer = window.setTimeout(() => setToast(null), TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const openPublish = useCallback(() => setPublishOpen(true), []);
  const closePublish = useCallback(() => setPublishOpen(false), []);

  const handlePublish = useCallback(
    async (draft: ProjectDraft, adminToken?: string): Promise<void> => {
      await createProject(draft, adminToken);
      setPublishOpen(false);
      setToast("Project published.");
    },
    [createProject],
  );

  return (
    <>
      <Header mode={repository.mode} onPublish={openPublish} />

      <main>
        <Hero projectCount={projects.length} />
        <ProjectsSection
          projects={projects}
          status={status}
          error={error}
          onRetry={reload}
        />
      </main>

      <Footer />

      <PublishDialog
        open={isPublishOpen}
        mode={repository.mode}
        onClose={closePublish}
        onPublish={handlePublish}
      />

      {toast !== null ? (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </>
  );
}
