/** Every call to our API goes through here. The session is an HttpOnly cookie, so the page never sees it. */
export type User = { id: string; email: string; name: string | null; role: "CUSTOMER" | "ADMIN" };

/** `message` is written for the customer and can be shown as it is. */
export class ApiError extends Error {
  constructor(readonly code: string, message: string) {
    super(message);
  }
}

export async function api<T>(path: string, { method = "GET", body }: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response;
  let data;
  try {
    const base = process.env.NEXT_PUBLIC_API_URL;
    if (!base) throw new Error("NEXT_PUBLIC_API_URL is not set, see .env.example");
    res = await fetch(`${base}${path}`, {
      method,
      credentials: "include",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    });
    data = res.status === 204 ? undefined : await res.json();
  } catch {
    throw new ApiError("NO_CONNECTION", "We can’t reach the shop right now. Check your connection and try again.");
  }
  if (!res.ok) throw new ApiError(data?.error?.code ?? "UNKNOWN", data?.error?.message ?? "Something went wrong. Please try again.");
  return data as T;
}
