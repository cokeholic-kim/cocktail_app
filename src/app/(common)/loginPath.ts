export type LoginReason = "favorite" | "recipe" | "note" | "drink";

/** 로그인 화면 주소. returnTo는 로그인을 마치고 돌아올 화면이고, 서버가 이 사이트의 주소인지 확인함 */
export function loginPath(reason?: LoginReason, returnTo?: string): string {
    const params = new URLSearchParams();
    if (reason) {
        params.set("from", reason);
    }
    if (returnTo && !/^\/(login|join)(?![\w-])/.test(returnTo)) {
        params.set("returnTo", returnTo);
    }
    return params.size > 0 ? `/login?${params}` : "/login";
}

/** 지금 보는 화면으로 돌아오는 로그인 주소. 브라우저에서 누를 때만 부름 */
export const loginPathFromHere = (reason?: LoginReason) =>
    loginPath(reason, window.location.pathname + window.location.search);
