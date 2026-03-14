import { apiFetch } from "./client";

export type AdminMe = {
  id: string;
  email: string;
  role: string;
};

export type AdminStats = {
  totalPosts: number;
  totalViews: number;
  pendingComments: number;
  unreadMessages: number;
};

export type AdminTag = { id: string; name: string; slug: string };
export type AdminCategory = { id: string; name: string; slug: string };

export type AdminPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentMd: string;
  coverUrl: string | null;
  status: "DRAFT" | "PUBLISHED";
  publishedAt: string | null;
  updatedAt: string;
  categoryId: string | null;
  categoryName: string | null;
  tags: AdminTag[];
};

export type AdminPostsListResponse = {
  page: number;
  pageSize: number;
  total: number;
  items: AdminPost[];
};

export type AdminAlbum = {
  id: string;
  title: string;
  description: string;
  coverUrl: string | null;
  date: string | null;
  status: string;
  photoCount: number;
};

export type AdminComment = {
  id: string;
  postSlug: string;
  postTitle: string;
  authorName: string;
  authorEmail: string | null;
  content: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
};

export type AdminMessage = {
  id: string;
  senderName: string;
  email: string | null;
  content: string;
  isRead: boolean;
  createdAt: string;
};

export async function adminLogin(email: string, password: string) {
  return apiFetch<{ ok: boolean }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function adminLogout() {
  return apiFetch<{ ok: boolean }>("/api/auth/logout", { method: "POST" });
}

export async function adminMe() {
  return apiFetch<AdminMe>("/api/auth/me");
}

export async function fetchAdminStats() {
  return apiFetch<AdminStats>("/api/admin/stats");
}

export async function fetchAdminPosts(params?: { page?: number; pageSize?: number; q?: string; status?: "DRAFT" | "PUBLISHED" }) {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.pageSize) qs.set("pageSize", String(params.pageSize));
  if (params?.q) qs.set("q", params.q);
  if (params?.status) qs.set("status", params.status);
  const url = `/api/admin/posts${qs.toString() ? `?${qs.toString()}` : ""}`;
  return apiFetch<AdminPostsListResponse>(url);
}

export async function createAdminPost(body: {
  slug?: string;
  title: string;
  excerpt: string;
  contentMd: string;
  coverUrl?: string;
  status?: "DRAFT" | "PUBLISHED";
  categoryId?: string;
  tags?: string[];
}) {
  return apiFetch<{ id: string; slug: string }>("/api/admin/posts", { method: "POST", body: JSON.stringify(body) });
}

export async function updateAdminPost(id: string, body: Partial<{
  title: string;
  excerpt: string;
  contentMd: string;
  coverUrl: string | null;
  status: "DRAFT" | "PUBLISHED";
  publishedAt: string | null;
  categoryId: string | null;
  tags: string[];
}>) {
  return apiFetch<{ id: string; slug: string }>(`/api/admin/posts/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function deleteAdminPost(id: string) {
  return apiFetch<{ ok: boolean }>(`/api/admin/posts/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function publishAdminPost(id: string) {
  return apiFetch<{ id: string; status: string; publishedAt: string | null }>(`/api/admin/posts/${encodeURIComponent(id)}/publish`, {
    method: "POST",
  });
}

export async function unpublishAdminPost(id: string) {
  return apiFetch<{ id: string; status: string; publishedAt: string | null }>(`/api/admin/posts/${encodeURIComponent(id)}/unpublish`, {
    method: "POST",
  });
}

export async function fetchAdminAlbums() {
  return apiFetch<AdminAlbum[]>("/api/admin/albums");
}

export async function createAdminAlbum(body: { title: string; description: string; coverUrl?: string; date?: string; status?: string }) {
  return apiFetch<AdminAlbum>("/api/admin/albums", { method: "POST", body: JSON.stringify(body) });
}

export async function updateAdminAlbum(id: string, body: Partial<{ title: string; description: string; coverUrl: string | null; date: string | null; status: string }>) {
  return apiFetch<AdminAlbum>(`/api/admin/albums/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(body) });
}

export async function deleteAdminAlbum(id: string) {
  return apiFetch<{ ok: boolean }>(`/api/admin/albums/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function fetchAdminComments(status?: "PENDING" | "APPROVED" | "REJECTED") {
  const qs = new URLSearchParams();
  if (status) qs.set("status", status);
  const url = `/api/admin/comments${qs.toString() ? `?${qs.toString()}` : ""}`;
  return apiFetch<AdminComment[]>(url);
}

export async function updateAdminCommentStatus(id: string, status: "APPROVED" | "REJECTED") {
  return apiFetch<{ id: string; status: string }>(`/api/admin/comments/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) });
}

export async function fetchAdminMessages(isRead?: boolean) {
  const qs = new URLSearchParams();
  if (isRead !== undefined) qs.set("isRead", String(isRead));
  const url = `/api/admin/messages${qs.toString() ? `?${qs.toString()}` : ""}`;
  return apiFetch<AdminMessage[]>(url);
}

export async function markAdminMessageRead(id: string) {
  return apiFetch<{ id: string; isRead: boolean }>(`/api/admin/messages/${encodeURIComponent(id)}/read`, { method: "PATCH" });
}

export async function fetchAdminCategories() {
  return apiFetch<AdminCategory[]>("/api/admin/categories");
}

export async function createAdminCategory(body: { name: string; slug?: string }) {
  return apiFetch<AdminCategory>("/api/admin/categories", { method: "POST", body: JSON.stringify(body) });
}

export async function updateAdminCategory(id: string, body: Partial<{ name: string; slug: string }>) {
  return apiFetch<AdminCategory>(`/api/admin/categories/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(body) });
}

export async function deleteAdminCategory(id: string) {
  return apiFetch<{ ok: boolean }>(`/api/admin/categories/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function fetchAdminTags() {
  return apiFetch<AdminTag[]>("/api/admin/tags");
}

export async function createAdminTag(body: { name: string; slug?: string }) {
  return apiFetch<AdminTag>("/api/admin/tags", { method: "POST", body: JSON.stringify(body) });
}

export async function updateAdminTag(id: string, body: Partial<{ name: string; slug: string }>) {
  return apiFetch<AdminTag>(`/api/admin/tags/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(body) });
}

export async function deleteAdminTag(id: string) {
  return apiFetch<{ ok: boolean }>(`/api/admin/tags/${encodeURIComponent(id)}`, { method: "DELETE" });
}

