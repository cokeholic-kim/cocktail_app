"use client";

import { useState } from "react";
import { BASE_URL } from "@/app/(common)/common";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";

const STORAGE_KEY = "soolae.backup";
const DAY = 24 * 60 * 60 * 1000;
const REMIND_AFTER_DAYS = 7;

function readLastTime(): number | null {
    try {
        return Number(window.localStorage.getItem(STORAGE_KEY)) || null;
    } catch {
        return null;
    }
}

/** 회원 글과 사진을 파일 하나로 내려받음. 마지막으로 받은 날은 이 브라우저에만 기억함 */
export default function BackupSection() {
    const [lastTime, setLastTime] = useState(readLastTime);
    const [openedAt] = useState(Date.now);
    const isLate = lastTime === null || openedAt - lastTime >= REMIND_AFTER_DAYS * DAY;

    const remember = () => {
        const now = Date.now();
        setLastTime(now);
        try {
            window.localStorage.setItem(STORAGE_KEY, String(now));
        } catch {
            // 저장이 막힌 브라우저에서는 화면을 여는 동안만 기억함
        }
    };

    return (
        <section aria-label="백업" className="max-w-2xl">
            <h2 className={uiTokenStyles.heading.section}>백업</h2>
            <p className="mt-1 text-muted">
                회원 글과 사진을 파일 하나로 받아요. 일주일에 한 번 받아 두면 사고가 나도 그때로 되돌릴 수 있어요.
            </p>
            <p className={`mt-4 font-semibold ${isLate ? "text-danger" : ""}`}>
                {lastTime === null
                    ? "이 브라우저에서 받은 적이 없어요."
                    : `마지막으로 받은 날: ${new Date(lastTime).toLocaleDateString("ko-KR", { dateStyle: "long" })}`}
                {lastTime !== null && isLate && " (일주일이 지났어요)"}
            </p>
            {/* download 를 붙이면 실패한 응답도 백업처럼 저장되므로, 파일로 받을지는 서버가 정함 */}
            <a href={`${BASE_URL}/admin/backup`} className={`${uiTokenStyles.button.secondary} mt-3`} onClick={remember}>
                백업 받기
            </a>
            <p className="mt-3 text-[15px] text-muted">
                회원이 혼자 보는 메모도 들어 있으니 다른 사람과 나누지 마세요. 30일이 지난 파일은 지워 주세요.
            </p>
        </section>
    );
}
