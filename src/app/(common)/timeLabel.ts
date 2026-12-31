const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** 초 단위 시각을 "3시간 전"처럼 씀. 일주일이 지나면 날짜 */
export function timeLabel(seconds: number, now = Date.now() / 1000): string {
    const passed = now - seconds;
    if (passed < MINUTE) {
        return "방금";
    }
    if (passed < HOUR) {
        return `${Math.floor(passed / MINUTE)}분 전`;
    }
    if (passed < DAY) {
        return `${Math.floor(passed / HOUR)}시간 전`;
    }
    if (passed < 7 * DAY) {
        return `${Math.floor(passed / DAY)}일 전`;
    }
    return new Date(seconds * 1000).toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" });
}
