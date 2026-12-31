import { BASE_URL } from "./common";
import { logWarn } from "./safeLogger";

/** body는 서버가 돌려준 내용. 실패하면 null */
export type SendResult<T = unknown> = { ok: boolean; status: number; code: number; body: T | null };

// 한글 한 글자가 3바이트라서 64KB의 3분의 1보다 조금 작게 잡음
const KEEPALIVE_MAX_LENGTH = 20_000;

let sendingCount = 0;
let changeCount = 0;

/** 지금부터 받는 내 정보가 그사이 보낸 변경보다 오래된 것인지 알려 주는 함수를 돌려줌 */
export function watchChanges(): () => boolean {
    const isSending = sendingCount > 0;
    const before = changeCount;
    return () => isSending || changeCount !== before;
}

/** 로그인한 사람의 정보를 바꾸는 요청. 실패해도 예외를 던지지 않음. code는 서버가 정한 오류 번호 */
export function postApi<T>(path: string, body: Record<string, unknown> = {}): Promise<SendResult<T>> {
    const json = JSON.stringify(body);
    return send(path, {
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: json,
        // 저장하는 중에 화면을 닫아도 끝까지 보냄. 브라우저는 64KB가 넘는 요청에 이 설정을 쓰면 거절함
        keepalive: json.length < KEEPALIVE_MAX_LENGTH,
    });
}

/** 사진처럼 파일이 든 요청 */
export function postForm<T>(path: string, form: FormData): Promise<SendResult<T>> {
    return send(path, { headers: { Accept: "application/json" }, body: form });
}

async function send<T>(path: string, init: RequestInit): Promise<SendResult<T>> {
    sendingCount += 1;
    changeCount += 1;
    try {
        const response = await fetch(`${BASE_URL}${path}`, {
            ...init,
            method: "POST",
        });
        const payload = (await response.json().catch(() => null)) as { result?: { resultCode?: number }; body?: T } | null;
        const code = payload?.result?.resultCode ?? 0;
        // 호스팅이 API 대신 안내 화면을 200으로 보내도 성공으로 보지 않음
        const ok = response.ok && code === 200;
        return { ok, status: response.status, code, body: ok ? (payload?.body ?? null) : null };
    } catch (error) {
        logWarn("Post failed:", error);
        return { ok: false, status: 0, code: 0, body: null };
    } finally {
        sendingCount -= 1;
    }
}
