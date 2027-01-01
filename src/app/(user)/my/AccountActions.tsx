"use client";

import { useState } from "react";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useLoginContext } from "@/app/(context)/LoginContext";

/** 로그아웃과 탈퇴. 탈퇴는 되돌릴 수 없어 한 번 더 확인함 */
export default function AccountActions({ onLeft }: { onLeft: () => void }) {
    const { logout, withdraw, isEditor } = useLoginContext();
    const [isAsking, setIsAsking] = useState(false);
    const [isFailed, setIsFailed] = useState(false);

    const leave = async (action: () => Promise<boolean>) => {
        const isLeft = await action();
        setIsFailed(!isLeft);
        if (isLeft) {
            onLeft();
        }
    };

    return (
        <div className="mt-8 border-t border-line pt-6">
            {isAsking ? (
                <div role="group" aria-label="탈퇴 확인">
                    <p className="mb-3">탈퇴하면 닉네임, 가진 재료, 찜과 직접 올린 레시피, 테이스팅 노트, 사진, 댓글이 바로 지워지고 되돌릴 수 없어요.</p>
                    <p className="mb-3">올린 술에 다른 회원의 글이 있으면 술 이름과 정보만 닉네임 없이 남아요.</p>
                    {isEditor && (
                        <p className="mb-3">
                            임시 저장한 글도 지워져요. 게시한 이야기는 닉네임 없이 남으니, 남기지 않으려면 먼저 지워 주세요.
                        </p>
                    )}
                    <div className="flex flex-wrap gap-3">
                        <button type="button" className={uiTokenStyles.button.primary} onClick={() => leave(withdraw)}>
                            모두 지우고 탈퇴
                        </button>
                        <button type="button" className={uiTokenStyles.button.secondary} onClick={() => setIsAsking(false)}>
                            그만두기
                        </button>
                    </div>
                </div>
            ) : (
                <div className="flex flex-wrap items-center gap-5">
                    <button type="button" className={uiTokenStyles.button.secondary} onClick={() => leave(logout)}>
                        로그아웃
                    </button>
                    <button type="button" className={uiTokenStyles.button.text} onClick={() => setIsAsking(true)}>
                        탈퇴
                    </button>
                </div>
            )}
            {isFailed && (
                <p role="alert" className="mt-3 text-[15px] text-danger">
                    처리하지 못했어요. 잠시 뒤 다시 시도해 주세요.
                </p>
            )}
        </div>
    );
}
