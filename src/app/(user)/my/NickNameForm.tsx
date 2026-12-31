"use client";

import React, { useState } from "react";
import TextField from "@/app/(common)/components/TextField";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { postApi } from "@/app/(common)/memberApi";
import { useLoginContext } from "@/app/(context)/LoginContext";
import { isValidNickName, memberErrorMessage, NICK_NAME_HINT } from "../nickName";

export default function NickNameForm({ nickName }: { nickName: string }) {
    const { reload } = useLoginContext();
    const [value, setValue] = useState(nickName);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const result = await postApi("/my/nickName", { nickName: value.trim() });
        if (!result.ok) {
            setError(memberErrorMessage(result.code));
            return;
        }
        await reload();
    };

    return (
        <form className="space-y-3" onSubmit={handleSubmit}>
            <TextField
                label="닉네임"
                name="nickName"
                autoComplete="off"
                maxLength={20}
                value={value}
                onChange={(e) => {
                    setValue(e.target.value);
                    setError(null);
                }}
                error={isValidNickName(value) ? error : NICK_NAME_HINT}
            />
            <button
                type="submit"
                className={uiTokenStyles.button.secondary}
                disabled={!isValidNickName(value) || value.trim() === nickName}
            >
                닉네임 바꾸기
            </button>
        </form>
    );
}
