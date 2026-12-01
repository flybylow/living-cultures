import path from "path";

export const DATA_DIR = path.join(process.cwd(), "data");
export const SESSIONS_DIR = path.join(DATA_DIR, "sessions");
export const CATALOG_PATH = path.join(DATA_DIR, "catalog.jsonld");

export function sessionDir(id: string): string {
  return path.join(SESSIONS_DIR, id);
}

export function sessionFilePath(id: string): string {
  return path.join(sessionDir(id), "session.jsonld");
}

export function sessionMediaDir(id: string): string {
  return path.join(sessionDir(id), "media");
}

export function mediaContentUrl(sessionId: string, filename: string): string {
  return `/api/media/sessions/${sessionId}/${filename}`;
}
