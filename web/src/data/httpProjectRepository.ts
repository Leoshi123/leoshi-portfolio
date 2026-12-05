import type { Project, ProjectDraft } from "../types";
import { RepositoryError } from "./errors";
import { parseProject, parseProjects } from "./guards";
import type { ProjectRepository, RepositoryMode } from "./projectRepository";
import { normalizeDraft } from "./validation";

interface RequestOptions {
  method?: "GET" | "POST" | "DELETE";
  body?: string;
  headers?: Record<string, string>;
}

async function readErrorDetail(response: Response): Promise<string> {
  try {
    const payload: unknown = await response.json();
    if (typeof payload === "object" && payload !== null) {
      const detail = (payload as Record<string, unknown>)["detail"];

      if (typeof detail === "string") {
        return detail;
      }
      if (Array.isArray(detail)) {
        const messages = detail
          .map((item) => {
            if (typeof item === "object" && item !== null) {
              const message = (item as Record<string, unknown>)["msg"];
              return typeof message === "string" ? message : null;
            }
            return null;
          })
          .filter((message): message is string => message !== null);
        if (messages.length > 0) {
          return messages.join(" ");
        }
      }
    }
  } catch {
    // The body was not JSON; fall through to the generic message.
  }
  return `Request failed with status ${response.status}.`;
}

/** API-backed repository used when VITE_API_URL points at the FastAPI service. */
export class HttpProjectRepository implements ProjectRepository {
  readonly mode: RepositoryMode = "remote";

  constructor(private readonly baseUrl: string) {}

  async list(): Promise<Project[]> {
    return parseProjects(await this.request("/api/projects"));
  }

  async create(draft: ProjectDraft, adminToken?: string): Promise<Project> {
    if (adminToken === undefined || adminToken.trim() === "") {
      throw new RepositoryError(
        "An admin token is required to publish through the API.",
      );
    }

    const payload = await this.request("/api/projects", {
      method: "POST",
      body: JSON.stringify(normalizeDraft(draft)),
      headers: {
        "Content-Type": "application/json",
        "X-Admin-Token": adminToken.trim(),
      },
    });

    return parseProject(payload);
  }

  private async request(path: string, options: RequestOptions = {}): Promise<unknown> {
    let response: Response;

    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        method: options.method ?? "GET",
        headers: { Accept: "application/json", ...options.headers },
        ...(options.body !== undefined ? { body: options.body } : {}),
      });
    } catch (cause) {
      throw new RepositoryError(
        `Could not reach the portfolio API at ${this.baseUrl}.`,
        { cause },
      );
    }

    if (!response.ok) {
      throw new RepositoryError(await readErrorDetail(response));
    }

    try {
      return await response.json();
    } catch (cause) {
      throw new RepositoryError("The portfolio API returned invalid JSON.", {
        cause,
      });
    }
  }
}
