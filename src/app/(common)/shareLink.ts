export type ShareOutcome = "shared" | "closed" | "copied" | "failed";

/** 앱을 고르는 창을 쓸 만한 기기. 컴퓨터의 공유 창에는 메신저가 거의 없음 */
export const canUseShareSheet = () =>
    typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches;

/** 기기의 공유 창을 엶. 쓸 수 없으면 null */
export async function openShareSheet(data: ShareData): Promise<"shared" | "closed" | null> {
    if (!canUseShareSheet()) {
        return null;
    }
    try {
        await navigator.share(data);
        return "shared";
    } catch (error) {
        // 창을 그냥 닫은 것은 실패가 아님
        return error instanceof DOMException && error.name === "AbortError" ? "closed" : null;
    }
}

/** 휴대폰에서는 카카오톡 같은 앱을 고르는 창을 열고, 컴퓨터에서는 주소를 복사함 */
export async function shareLink(title: string, path: string): Promise<ShareOutcome> {
    const url = window.location.origin + path;
    const outcome = await openShareSheet({ title, url });
    if (outcome) {
        return outcome;
    }
    try {
        await navigator.clipboard.writeText(url);
        return "copied";
    } catch {
        return "failed";
    }
}
