const TOKEN_KEY = "zeta_token";
const GUEST_KEY = "zeta_guest";
const memory: Record<string, string | null> = {};

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key) ?? memory[key] ?? null;
  } catch {
    return memory[key] ?? null;
  }
}

function write(key: string, value: string | null) {
  memory[key] = value;
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // storage unavailable, memory copy is enough
  }
}

/**
 * Same-origin fetch that always carries the signed session token in a header,
 * so the session survives embedded frames where cookies are not sent.
 */
export async function zfetch(
  input: string,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers ?? {});
  const token = read(TOKEN_KEY);
  if (token) headers.set("x-zeta-token", token);
  if (read(GUEST_KEY) === "1") headers.set("x-zeta-guest", "1");

  const res = await fetch(input, { ...init, headers, credentials: "include" });

  if (input.startsWith("/api/auth/logout")) {
    write(TOKEN_KEY, null);
    write(GUEST_KEY, "1");
  } else if (
    input.startsWith("/api/auth/") ||
    input.startsWith("/api/game/")
  ) {
    try {
      const data = (await res.clone().json()) as { token?: string | null };
      if (res.ok && typeof data.token === "string" && data.token) {
        write(TOKEN_KEY, data.token);
        write(GUEST_KEY, null);
      }
    } catch {
      // not json
    }
  }
  return res;
}
