"use client";

import { useState } from "react";
import { RiShareForwardLine } from "react-icons/ri";
import { uiTokenStyles } from "./uiTokens";

interface ShareButtonProps {
    title: string;
    /** 공유할 화면 주소 */
    path: string;
}

/** 휴대폰에서는 카카오톡 같은 앱을 고르는 창을 열고, 컴퓨터에서는 주소를 복사함 */
export default function ShareButton({ title, path }: ShareButtonProps) {
    const [message, setMessage] = useState("");

    const share = async () => {
        const url = window.location.origin + path;
        if (typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
            try {
                await navigator.share({ title, url });
                return;
            } catch (error) {
                // 창을 그냥 닫은 것은 실패가 아님
                if (error instanceof DOMException && error.name === "AbortError") {
                    return;
                }
            }
        }
        try {
            await navigator.clipboard.writeText(url);
            setMessage("주소를 복사했어요.");
        } catch {
            setMessage("복사하지 못했어요. 주소창의 주소를 복사해 주세요.");
        }
    };

    return (
        <>
            <button type="button" className={`${uiTokenStyles.button.secondary} gap-2`} onClick={share}>
                <RiShareForwardLine aria-hidden="true" className="h-6 w-6" />
                공유
            </button>
            <span role="status" className="text-[15px] empty:absolute">
                {message}
            </span>
        </>
    );
}
