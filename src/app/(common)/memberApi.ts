import { BASE_URL } from "./common";
import { logWarn } from "./safeLogger";

export type SendResult = { ok: boolean; status: number; code: number };

/** 로그인한 사람의 정보를 바꾸는 요청. 실패해도 예외를 던지지 않음. code는 서버가 정한 오류 번호 */
export async function postApi(path: string, body: Record<string, unknown> = {}): Promise<SendResult> {
    try {
        const response = await fetch(`${BASE_URL}${path}`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(body),
            // 저장하는 중에 화면을 닫아도 끝까지 보냄
            keepalive: true,
        });
        const payload = (await response.json().catch(() => null)) as { result?: { resultCode?: number } } | null;
        return { ok: response.ok, status: response.status, code: payload?.result?.resultCode ?? 0 };
    } catch (error) {
        logWarn("Post failed:", error);
        return { ok: false, status: 0, code: 0 };
    }
}
