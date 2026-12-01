import fs from "fs/promises";
import path from "path";
import {
  fromCatalogJsonLd,
  fromSessionJsonLd,
  toCatalogJsonLd,
  toSessionJsonLd,
} from "./jsonld";
import { makeSessionId } from "./format";
import {
  CATALOG_PATH,
  SESSIONS_DIR,
  mediaContentUrl,
  sessionDir,
  sessionFilePath,
  sessionMediaDir,
} from "./paths";
import {
  contentTypeForFilename,
  maxBytesForKind,
  mediaKindFromFile,
  mediaKindFromFilename,
  tooLargeMessage,
  type MediaUploadResult,
} from "./media";
import type { Catalog, CatalogEntry, Session, SessionUpdateInput } from "./types";

async function ensureDataDirs(): Promise<void> {
  await fs.mkdir(SESSIONS_DIR, { recursive: true });
  const catalogExists = await fs
    .access(CATALOG_PATH)
    .then(() => true)
    .catch(() => false);
  if (!catalogExists) {
    const empty: Catalog = { updatedAt: new Date().toISOString(), sessions: [] };
    await fs.writeFile(
      CATALOG_PATH,
      `${JSON.stringify(toCatalogJsonLd(empty), null, 2)}\n`,
      "utf8",
    );
  }
}

async function readCatalog(): Promise<Catalog> {
  await ensureDataDirs();
  const raw = await fs.readFile(CATALOG_PATH, "utf8");
  return fromCatalogJsonLd(JSON.parse(raw) as Record<string, unknown>);
}

async function writeCatalog(catalog: Catalog): Promise<void> {
  catalog.updatedAt = new Date().toISOString();
  await fs.writeFile(
    CATALOG_PATH,
    `${JSON.stringify(toCatalogJsonLd(catalog), null, 2)}\n`,
    "utf8",
  );
}

function toCatalogEntry(session: Session): CatalogEntry {
  return {
    id: session.id,
    title: session.title,
    startedAt: session.startedAt,
    updatedAt: session.updatedAt,
    visibility: session.visibility,
  };
}

async function upsertCatalogEntry(session: Session): Promise<void> {
  const catalog = await readCatalog();
  const index = catalog.sessions.findIndex((entry) => entry.id === session.id);
  const entry = toCatalogEntry(session);
  if (index >= 0) {
    catalog.sessions[index] = entry;
  } else {
    catalog.sessions.push(entry);
  }
  catalog.sessions.sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime(),
  );
  await writeCatalog(catalog);
}

async function writeSession(session: Session): Promise<void> {
  await fs.mkdir(sessionDir(session.id), { recursive: true });
  await fs.writeFile(
    sessionFilePath(session.id),
    `${JSON.stringify(toSessionJsonLd(session), null, 2)}\n`,
    "utf8",
  );
  await upsertCatalogEntry(session);
}

export async function listSessions(): Promise<Session[]> {
  await ensureDataDirs();
  const catalog = await readCatalog();
  const sessions = await Promise.all(
    catalog.sessions.map((entry) => getSession(entry.id)),
  );
  return sessions.filter((session): session is Session => session !== null);
}

export async function getPublicSessions(): Promise<Session[]> {
  const sessions = await listSessions();
  return sessions.filter((session) => session.visibility === "public");
}

export async function getPublicSession(id: string): Promise<Session | null> {
  const session = await getSession(id);
  if (!session || session.visibility !== "public") return null;
  return session;
}

export async function getSession(id: string): Promise<Session | null> {
  try {
    const raw = await fs.readFile(sessionFilePath(id), "utf8");
    return normalizeSessionMedia(
      fromSessionJsonLd(JSON.parse(raw) as Record<string, unknown>),
    );
  } catch {
    return null;
  }
}

export async function createSession(): Promise<Session> {
  await ensureDataDirs();
  const now = new Date();
  const session: Session = {
    id: makeSessionId(now),
    title: "",
    text: "",
    location: "",
    startedAt: now.toISOString(),
    updatedAt: now.toISOString(),
    visibility: "private",
    tags: [],
    media: [],
  };
  await fs.mkdir(sessionMediaDir(session.id), { recursive: true });
  await writeSession(session);
  return session;
}

async function removeCatalogEntry(id: string): Promise<void> {
  const catalog = await readCatalog();
  catalog.sessions = catalog.sessions.filter((entry) => entry.id !== id);
  await writeCatalog(catalog);
}

export async function deleteSession(id: string): Promise<boolean> {
  const session = await getSession(id);
  if (!session) return false;

  await fs.rm(sessionDir(id), { recursive: true, force: true });
  await removeCatalogEntry(id);
  return true;
}

export async function deleteSessionMedia(
  sessionId: string,
  mediaId: string,
): Promise<Session | null> {
  const session = await getSession(sessionId);
  if (!session) return null;

  const item = session.media.find((media) => media.id === mediaId);
  if (!item) return session;

  await fs.rm(path.join(sessionMediaDir(sessionId), item.filename), {
    force: true,
  });
  session.media = session.media.filter((media) => media.id !== mediaId);
  session.updatedAt = new Date().toISOString();
  await writeSession(session);
  return session;
}

export async function updateSession(
  id: string,
  input: SessionUpdateInput,
): Promise<Session | null> {
  const session = await getSession(id);
  if (!session) return null;

  if (input.title !== undefined) session.title = input.title.trim();
  if (input.text !== undefined) session.text = input.text;
  if (input.location !== undefined) session.location = input.location.trim();
  if (input.tags !== undefined) session.tags = input.tags;
  if (input.visibility !== undefined) session.visibility = input.visibility;
  session.updatedAt = new Date().toISOString();

  await writeSession(session);
  return session;
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/** Next free index — never reuse numbers (avoids overwrites after deletes). */
async function allocateMediaFilename(
  sessionId: string,
  session: Session,
  originalName: string,
  kind: "image" | "video",
): Promise<string> {
  const ext = path.extname(originalName).toLowerCase();
  const fallback = kind === "video" ? ".mp4" : ".jpg";
  const suffix = ext || fallback;
  const dir = sessionMediaDir(sessionId);

  let maxIndex = session.media.reduce((max, item) => {
    const num = Number.parseInt(item.id, 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);

  try {
    const files = await fs.readdir(dir);
    for (const file of files) {
      const num = Number.parseInt(path.parse(file).name, 10);
      if (!Number.isNaN(num)) maxIndex = Math.max(maxIndex, num);
    }
  } catch {
    // media dir may not exist yet
  }

  let index = maxIndex + 1;
  let filename = `${String(index).padStart(3, "0")}${suffix}`;
  while (await fileExists(path.join(dir, filename))) {
    index += 1;
    filename = `${String(index).padStart(3, "0")}${suffix}`;
  }

  return filename;
}

export async function addSessionMedia(
  id: string,
  file: File,
): Promise<MediaUploadResult> {
  const session = await getSession(id);
  if (!session) {
    return { ok: false, code: "NOT_FOUND", message: "Session not found" };
  }

  const kind = mediaKindFromFile(file);
  if (!kind) {
    return {
      ok: false,
      code: "UNSUPPORTED",
      message: "Only images and short videos are supported",
    };
  }

  if (file.size > maxBytesForKind(kind)) {
    return {
      ok: false,
      code: "TOO_LARGE",
      message: tooLargeMessage(kind, file.size),
    };
  }

  // Re-read so back-to-back uploads each see the latest media list.
  const latest = await getSession(id);
  if (!latest) {
    return { ok: false, code: "NOT_FOUND", message: "Session not found" };
  }

  await fs.mkdir(sessionMediaDir(id), { recursive: true });
  const filename = await allocateMediaFilename(id, latest, file.name, kind);
  const buffer = Buffer.from(await file.arrayBuffer());
  const filePath = path.join(sessionMediaDir(id), filename);
  await fs.writeFile(filePath, buffer);

  const now = new Date().toISOString();
  latest.media.push({
    id: path.parse(filename).name,
    kind,
    filename,
    contentUrl: mediaContentUrl(id, filename),
    createdAt: now,
  });
  latest.updatedAt = now;

  await writeSession(latest);
  return { ok: true, session: latest };
}

export async function readMediaFile(
  sessionId: string,
  filename: string,
): Promise<{ buffer: Buffer; contentType: string } | null> {
  const filePath = path.join(sessionMediaDir(sessionId), filename);
  try {
    const buffer = await fs.readFile(filePath);
    return { buffer, contentType: contentTypeForFilename(filename) };
  } catch {
    return null;
  }
}

/** Backfill kind on legacy sessions that only stored ImageObject. */
export function normalizeSessionMedia(session: Session): Session {
  const seen = new Set<string>();
  const media = session.media
    .map((item) => ({
      ...item,
      kind: item.kind ?? mediaKindFromFilename(item.filename),
    }))
    .filter((item) => {
      const key = item.filename || item.id;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  return { ...session, media };
}
