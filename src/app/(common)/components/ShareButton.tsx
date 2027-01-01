"use client";

import { useState } from "react";
import { RiShareForwardLine } from "react-icons/ri";
import { shareLink } from "../shareLink";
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
        const outcome = await shareLink(title, path);
        if (outcome === "copied") {
            setMessage("주소를 복사했어요.");
        } else if (outcome === "failed") {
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
