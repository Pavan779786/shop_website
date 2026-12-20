export type ApiResult<T> = T & { error?: string; message?: string };

export async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<ApiResult<T>> {
  const res = await fetch(url, {
    cache: "no-store",
    ...options,
    headers: {
      ...(options.body && !(options.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...(options.headers ?? {}),
    },
  });
  let data: ApiResult<T>;
  try {
    data = (await res.json()) as ApiResult<T>;
  } catch {
    data = {} as ApiResult<T>;
  }
  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined" && window.location.pathname.startsWith("/admin")) {
      window.location.href = "/admin/login";
    }
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}

export async function uploadImage(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  const data = await apiRequest<{ url: string }>("/api/admin/upload", { method: "POST", body });
  return data.url;
}

export function toPaise(value: string | number): number {
  const n = typeof value === "number" ? value : Number(String(value).replace(/,/g, "").trim());
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100);
}

export function toRupees(paise: number): string {
  const n = paise / 100;
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}
