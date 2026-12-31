"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useLoginContext } from "@/app/(context)/LoginContext";
import { DataStateNotice, NoticePanel } from "./dataStateNotice";
import { uiTokenStyles } from "./uiTokens";

/** 권한이 있는 사람에게만 화면을 보여 줌. 화면을 가릴 뿐이고 자료를 지키는 일은 서버가 함 */
export default function MemberOnly({ need, children }: { need: "member" | "editor" | "admin"; children: ReactNode }) {
    const { isChecking, isLogin, isEditor, isAdmin } = useLoginContext();
    const isAllowed = { member: isLogin, editor: isEditor, admin: isAdmin }[need];

    if (isAllowed) {
        return children;
    }

    return (
        <div className={`${uiTokenStyles.layout.gutter} py-10`}>
            {isChecking && <DataStateNotice state="loading" pageLabel="화면" />}
            {!isChecking && !isLogin && (
                <NoticePanel title="로그인하면 볼 수 있어요">
                    <Link href="/login" className={uiTokenStyles.button.primary}>
                        로그인하기
                    </Link>
                </NoticePanel>
            )}
            {!isChecking && isLogin && (
                <NoticePanel title={`${need === "admin" ? "관리자" : "에디터"}만 볼 수 있어요`}>
                    <Link href="/" className={uiTokenStyles.button.primary}>
                        홈으로 가기
                    </Link>
                </NoticePanel>
            )}
        </div>
    );
}
