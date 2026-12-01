export type Visibility = "private" | "public";
export type MediaKind = "image" | "video";

export interface SessionMedia {
  id: string;
  kind: MediaKind;
  filename: string;
  contentUrl: string;
  caption?: string;
  createdAt: string;
}

export interface Session {
  id: string;
  title: string;
  text: string;
  location: string;
  startedAt: string;
  updatedAt: string;
  visibility: Visibility;
  tags: string[];
  media: SessionMedia[];
}

export interface CatalogEntry {
  id: string;
  title: string;
  startedAt: string;
  updatedAt: string;
  visibility: Visibility;
}

export interface Catalog {
  updatedAt: string;
  sessions: CatalogEntry[];
}

export interface SessionUpdateInput {
  title?: string;
  text?: string;
  location?: string;
  tags?: string[];
  visibility?: Visibility;
}
