"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import TextField from "@/app/(common)/components/TextField";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { postApi } from "@/app/(common)/memberApi";
import { useLoginContext } from "@/app/(context)/LoginContext";
import { isValidNickName, memberErrorMessage, NICK_NAME_HINT } from "../nickName";

const JOIN_EXPIRED = 301;

/** 소셜 로그인을 마친 사람이 닉네임을 정하는 화면 */
function JoinForm() {
    const router = useRouter();
    const { reload } = useLoginContext();
    const [nickName, setNickName] = useState("");
    const [isAdult, setIsAdult] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [errorCode, setErrorCode] = useState<number | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSending(true);
        setErrorCode(null);
        const result = await postApi<{ returnTo: string | null }>("/join", { nickName: nickName.trim(), isAdult });
        setIsSending(false);

        if (!result.ok) {
            setErrorCode(result.code);
            return;
        }
        await reload();
        router.push(result.body?.returnTo ?? "/my");
    };

    return (
        <div className="mx-auto w-full max-w-md px-4 pb-16 pt-6 md:pt-14">
            <h1 className={uiTokenStyles.heading.page}>닉네임을 정해 주세요</h1>
            <p className="mb-6 mt-2">이것만 정하면 가입이 끝나요.</p>
            <form className="space-y-5" onSubmit={handleSubmit}>
                <TextField
                    label="닉네임"
                    name="nickName"
                    autoComplete="off"
                    maxLength={20}
                    value={nickName}
                    onChange={(e) => setNickName(e.target.value)}
                    error={nickName && !isValidNickName(nickName) ? NICK_NAME_HINT : null}
                />
                <label className="flex min-h-[44px] items-center gap-3">
                    <input
                        type="checkbox"
                        className="h-5 w-5 accent-noerok"
                        checked={isAdult}
                        onChange={(e) => setIsAdult(e.target.checked)}
                    />
                    만 19세 이상이에요
                </label>
                {errorCode !== null && (
                    <p role="alert" className="text-[15px] text-danger">
                        {memberErrorMessage(errorCode)}{" "}
                        {errorCode === JOIN_EXPIRED && (
                            <Link href="/login" className="underline underline-offset-4">
                                로그인하기
                            </Link>
                        )}
                    </p>
                )}
                <p className="text-[15px]">
                    가입하면{" "}
                    <Link href="/terms" target="_blank" className="underline underline-offset-4">
                        이용약관
                    </Link>
                    에 동의하는 것으로 봐요.
                </p>
                <button
                    type="submit"
                    className={`${uiTokenStyles.button.primary} w-full`}
                    disabled={!isValidNickName(nickName) || !isAdult || isSending}
                >
                    가입하기
                </button>
            </form>
            <p className="mt-6 text-[15px] text-muted">
                닉네임, 고른 재료, 찜, 직접 올린 글만 저장해요. 레시피와 댓글에는 닉네임이 함께 보여요.{" "}
                <Link href="/privacy" target="_blank" className="text-ink underline underline-offset-4">
                    개인정보 처리방침
                </Link>
            </p>
        </div>
    );
}

export default JoinForm;
