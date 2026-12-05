const rawApiUrl = (import.meta.env.VITE_API_URL ?? "").trim();

export const apiBaseUrl = rawApiUrl.replace(/\/+$/, "");

export const site = {
  name: "LeoshiFox",
  handle: "@Leoshi123",
  role: "Full-stack developer",
  bio: "I build developer tools, web apps and experiments across Python, React and TypeScript. Learning something new every day, shipping what I learn.",
  githubUrl: "https://github.com/Leoshi123",
  photoUrl: `${import.meta.env.BASE_URL}leoshi_perfil.jpg`,
} as const;
