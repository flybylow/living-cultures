import type { Catalog, Session, SessionMedia } from "./types";

export const GROG_CONTEXT = {
  "@vocab": "https://arty.local/grog/",
  schema: "http://schema.org/",
  dcterms: "http://purl.org/dc/terms/",
} as const;

export function sessionUri(id: string): string {
  return `grog:sessions/${id}`;
}

export function toSessionJsonLd(session: Session): Record<string, unknown> {
  return {
    "@context": GROG_CONTEXT,
    "@id": sessionUri(session.id),
    "@type": "Session",
    title: session.title,
    text: session.text,
    location: session.location,
    startedAt: session.startedAt,
    updatedAt: session.updatedAt,
    visibility: session.visibility,
    tags: session.tags,
    media: session.media.map(toMediaJsonLd),
  };
}

function toMediaJsonLd(media: SessionMedia): Record<string, unknown> {
  return {
    "@type": media.kind === "video" ? "schema:VideoObject" : "schema:ImageObject",
    kind: media.kind,
    identifier: media.id,
    filename: media.filename,
    contentUrl: media.contentUrl,
    caption: media.caption ?? "",
    createdAt: media.createdAt,
  };
}

export function fromSessionJsonLd(raw: Record<string, unknown>): Session {
  const id = String(raw["@id"] ?? "").replace(/^grog:sessions\//, "");
  const media = Array.isArray(raw.media)
    ? raw.media.map((item) => fromMediaJsonLd(item as Record<string, unknown>))
    : [];

  return {
    id,
    title: String(raw.title ?? ""),
    text: String(raw.text ?? ""),
    location: String(raw.location ?? ""),
    startedAt: String(raw.startedAt ?? new Date().toISOString()),
    updatedAt: String(raw.updatedAt ?? new Date().toISOString()),
    visibility: raw.visibility === "public" ? "public" : "private",
    tags: Array.isArray(raw.tags) ? raw.tags.map(String) : [],
    media,
  };
}

function fromMediaJsonLd(raw: Record<string, unknown>): SessionMedia {
  const filename = String(raw.filename ?? "");
  const type = String(raw["@type"] ?? "");
  const kind =
    raw.kind === "video" || type.includes("VideoObject")
      ? "video"
      : "image";

  return {
    id: String(raw.identifier ?? filename),
    kind,
    filename,
    contentUrl: String(raw.contentUrl ?? ""),
    caption: raw.caption ? String(raw.caption) : undefined,
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
  };
}

export function toCatalogJsonLd(catalog: Catalog): Record<string, unknown> {
  return {
    "@context": GROG_CONTEXT,
    "@id": "grog:catalog",
    "@type": "Catalog",
    updatedAt: catalog.updatedAt,
    sessions: catalog.sessions,
  };
}

export function fromCatalogJsonLd(raw: Record<string, unknown>): Catalog {
  return {
    updatedAt: String(raw.updatedAt ?? new Date().toISOString()),
    sessions: Array.isArray(raw.sessions)
      ? (raw.sessions as Catalog["sessions"])
      : [],
  };
}
