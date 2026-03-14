import { apiFetch } from "./client";

export type ApiPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content?: string;
  date: string | null;
  readTime: string;
  imageUrl: string;
  tags: string[];
  viewCount?: number;
  likeCount?: number;
};

export type ApiComment = {
  id: string;
  postId: string;
  author: string;
  content: string;
  date: string;
  status: "approved" | "pending" | "rejected";
};

export type ApiAlbum = {
  id: string;
  title: string;
  cover: string;
  photoCount: number;
  date: string | null;
  description: string;
};

export type ApiAlbumDetail = ApiAlbum & {
  photos: Array<{ id: string; url: string; width: number | null; height: number | null }>;
};

export type PostsListResponse = {
  page: number;
  pageSize: number;
  total: number;
  items: ApiPost[];
};

export async function fetchPosts(params?: {
  page?: number;
  pageSize?: number;
  q?: string;
  tag?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.pageSize) qs.set("pageSize", String(params.pageSize));
  if (params?.q) qs.set("q", params.q);
  if (params?.tag) qs.set("tag", params.tag);
  const url = `/api/posts${qs.toString() ? `?${qs.toString()}` : ""}`;
  return apiFetch<PostsListResponse>(url);
}

export async function fetchPost(slug: string) {
  return apiFetch<ApiPost>(`/api/posts/${encodeURIComponent(slug)}`);
}

export async function fetchComments(slug: string) {
  return apiFetch<ApiComment[]>(`/api/posts/${encodeURIComponent(slug)}/comments`);
}

export async function submitComment(
  slug: string,
  body: { authorName: string; authorEmail?: string; content: string },
) {
  return apiFetch<{ id: string; status: string }>(`/api/posts/${encodeURIComponent(slug)}/comments`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function fetchAlbums() {
  return apiFetch<ApiAlbum[]>("/api/albums");
}

export async function fetchAlbum(id: string) {
  return apiFetch<ApiAlbumDetail>(`/api/albums/${encodeURIComponent(id)}`);
}

export async function submitMessage(body: { senderName: string; email?: string; content: string }) {
  return apiFetch<{ id: string }>("/api/messages", { method: "POST", body: JSON.stringify(body) });
}

