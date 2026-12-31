import { BASE_URL } from "./common";
import { logWarn } from "./safeLogger";

export type FetchResult<T> =
    | { ok: true; data: T; status: number; error: null }
    | { ok: false; data: null; status: number; error: string };

function failure(status: number, error: string) {
    return { ok: false, data: null, status, error } as const;
}

/** API 응답 `{ result, body }`에서 body만 꺼냅니다. 실패해도 예외를 던지지 않습니다. */
export async function fetchApiBody<T>(path: string): Promise<FetchResult<T>> {
    try {
        const response = await fetch(`${BASE_URL}${path}`, {
            headers: { Accept: "application/json" },
        });

        if (!response.ok) {
            return failure(response.status, `HTTP error! status: ${response.status}`);
        }

        const contentType = response.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
            return failure(response.status, "Unexpected response content type");
        }

        const payload = await response.json().catch(() => null) as { body?: T } | null;
        if (payload?.body == null) {
            return failure(response.status, "Invalid response format");
        }

        return { ok: true, data: payload.body, status: response.status, error: null };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown fetch error";
        logWarn("Fetch failed:", message);
        return failure(0, message);
    }
}
