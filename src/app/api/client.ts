export type ApiError = {
  status: number;
  message: string;
};

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const base = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE ?? "";
  const url = `${base}${path}`;

  const res = await fetch(url, {
    credentials: "include",
    ...init,
    headers: {
      ...(init?.headers ?? {}),
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    const message = await res.text().catch(() => "");
    const error: ApiError = {
      status: res.status,
      message: message || res.statusText,
    };
    throw error;
  }

  return (await res.json()) as T;
}

