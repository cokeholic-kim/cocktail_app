import { BASE_URL } from "./common";
import { logWarn } from "./safeLogger";

export type SendResult = { ok: boolean; status: number; code: number };

let sendingCount = 0;
let changeCount = 0;

/** 지금부터 받는 내 정보가 그사이 보낸 변경보다 오래된 것인지 알려 주는 함수를 돌려줌 */
export function watchChanges(): () => boolean {
    const isSending = sendingCount > 0;
    const before = changeCount;
    return () => isSending || changeCount !== before;
}

/** 로그인한 사람의 정보를 바꾸는 요청. 실패해도 예외를 던지지 않음. code는 서버가 정한 오류 번호 */
export async function postApi(path: string, body: Record<string, unknown> = {}): Promise<SendResult> {
    sendingCount += 1;
    changeCount += 1;
    try {
        const response = await fetch(`${BASE_URL}${path}`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(body),
            // 저장하는 중에 화면을 닫아도 끝까지 보냄
            keepalive: true,
        });
        const payload = (await response.json().catch(() => null)) as { result?: { resultCode?: number } } | null;
        const code = payload?.result?.resultCode ?? 0;
        // 호스팅이 API 대신 안내 화면을 200으로 보내도 성공으로 보지 않음
        return { ok: response.ok && code === 200, status: response.status, code };
    } catch (error) {
        logWarn("Post failed:", error);
        return { ok: false, status: 0, code: 0 };
    } finally {
        sendingCount -= 1;
    }
}
