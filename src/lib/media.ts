import type { MediaKind } from "./types";

/** Keep repo-friendly; raise when moving media to Blob storage. */
export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 25 * 1024 * 1024;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const VIDEO_EXTENSIONS = new Set([".mp4", ".mov", ".webm", ".m4v"]);
const IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".heic",
  ".heif",
]);

export function mediaKindFromFilename(filename: string): MediaKind {
  const ext = filename.slice(filename.lastIndexOf(".")).toLowerCase();
  if (VIDEO_EXTENSIONS.has(ext)) return "video";
  return "image";
}

export function mediaKindFromFile(file: File): MediaKind | null {
  if (file.type.startsWith("video/")) return "video";
  if (file.type.startsWith("image/")) return "image";
  const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  if (VIDEO_EXTENSIONS.has(ext)) return "video";
  if (IMAGE_EXTENSIONS.has(ext)) return "image";
  return null;
}

export function maxBytesForKind(kind: MediaKind): number {
  return kind === "video" ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
}

export function formatMaxSize(kind: MediaKind): string {
  return formatFileSize(maxBytesForKind(kind));
}

export function tooLargeMessage(kind: MediaKind, bytes: number): string {
  return `${kind === "video" ? "Video" : "Image"} is ${formatFileSize(bytes)} — max ${formatMaxSize(kind)}`;
}

export function contentTypeForFilename(filename: string): string {
  const ext = filename.slice(filename.lastIndexOf(".")).toLowerCase();
  switch (ext) {
    case ".png":
      return "image/png";
    case ".webp":
      return "image/webp";
    case ".gif":
      return "image/gif";
    case ".mp4":
      return "video/mp4";
    case ".webm":
      return "video/webm";
    case ".mov":
    case ".m4v":
      return "video/quicktime";
    default:
      return mediaKindFromFilename(filename) === "video"
        ? "video/mp4"
        : "image/jpeg";
  }
}

export type MediaUploadResult =
  | { ok: true; session: import("./types").Session }
  | {
      ok: false;
      code: "NOT_FOUND" | "TOO_LARGE" | "UNSUPPORTED";
      message: string;
    };
