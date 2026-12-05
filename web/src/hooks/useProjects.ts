import { useCallback, useEffect, useState } from "react";
import { toErrorMessage } from "../data/errors";
import type { ProjectRepository } from "../data/projectRepository";
import type { Project, ProjectDraft } from "../types";

type LoadStatus = "loading" | "ready" | "error";

interface UseProjectsResult {
  projects: Project[];
  status: LoadStatus;
  error: string | null;
  reload: () => void;
  createProject: (draft: ProjectDraft, adminToken?: string) => Promise<void>;
}

export function useProjects(repository: ProjectRepository): UseProjectsResult {
  const [projects, setProjects] = useState<Project[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    setStatus("loading");
    setError(null);

    repository
      .list()
      .then((loaded) => {
        if (cancelled) {
          return;
        }
        setProjects(loaded);
        setStatus("ready");
      })
      .catch((cause: unknown) => {
        if (cancelled) {
          return;
        }
        setError(toErrorMessage(cause));
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [repository, reloadToken]);

  const reload = useCallback(() => {
    setReloadToken((current) => current + 1);
  }, []);

  const createProject = useCallback(
    async (draft: ProjectDraft, adminToken?: string): Promise<void> => {
      const created = await repository.create(draft, adminToken);
      setProjects((current) => [created, ...current]);
    },
    [repository],
  );

  return { projects, status, error, reload, createProject };
}
