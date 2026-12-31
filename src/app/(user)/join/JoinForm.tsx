"use client";

import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { BASE_URL } from "@/app/(common)/common";
import { NoticePanel } from "@/app/(common)/components/dataStateNotice";
import TextField from "@/app/(common)/components/TextField";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { logWarn } from "@/app/(common)/safeLogger";

type JoinPayload = {
    name: string;
    email: string;
    password: string;
};

function trimText(value: string): string {
    return value.trim();
}

function buildJoinPayload(formData: FormData): JoinPayload {
    return {
        name: trimText(String(formData.get("name") ?? "")),
        email: trimText(String(formData.get("email") ?? "")),
        password: String(formData.get("password") ?? ""),
    };
}

function isValidJoinResponsePayload(
    response: unknown,
): response is { result: { resultCode: number; resultMessage?: string }; body?: string } {
    if (!response || typeof response !== "object" || response === null) {
        return false;
    }

    const typed = response as {
        result?: { resultCode?: unknown; resultMessage?: unknown };
        body?: unknown;
    };

    if (!typed.result || typeof typed.result !== "object") {
        return false;
    }

    if (typeof typed.result.resultCode !== "number") {
        return false;
    }

    if ("body" in typed && typed.body !== undefined && typeof typed.body !== "string") {
        return false;
    }

    return true;
}

const PASSWORD_RULES = [
    { label: "8자 이상", test: (value: string) => value.length >= 8 },
    { label: "영문 대문자", test: (value: string) => /[A-Z]/.test(value) },
    { label: "영문 소문자", test: (value: string) => /[a-z]/.test(value) },
    { label: "숫자", test: (value: string) => /[0-9]/.test(value) },
    { label: "특수문자", test: (value: string) => /[!@#$%^&*(),.?":{}|<>]/.test(value) },
];

const isValidName = (name: string) => /^[가-힣a-zA-Z0-9_-]+$/.test(name);
const isValidEmail = (email: string) => email.trim() !== "" && email.includes("@");
const isValidPassword = (password: string) => PASSWORD_RULES.every(({ test }) => test(password));

function JoinForm() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isPasswordShown, setIsPasswordShown] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [doneMessage, setDoneMessage] = useState<string | null>(null);
    const router = useRouter();

    const isValid = isValidName(name) && isValidEmail(email) && isValidPassword(password);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);

        const data = buildJoinPayload(new FormData(e.currentTarget));

        if (!isValidName(data.name) || !isValidEmail(data.email) || !isValidPassword(data.password)) {
            setError("입력한 내용을 다시 확인해 주세요.");
            return;
        }

        try {
            const response = await fetch(`${BASE_URL}/join`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            if (response.status === 404) {
                setError("회원가입 기능을 준비하고 있어요. 칵테일과 재료는 가입 없이 볼 수 있어요.");
                return;
            }

            if (!response.ok) {
                setError("가입하지 못했어요. 잠시 뒤 다시 시도해 주세요.");
                return;
            }

            const contentType = response.headers.get("content-type") || "";
            if (!contentType.includes("application/json")) {
                throw new Error("Invalid response content type");
            }

            const text = await response.text();
            if (!text.trim()) {
                throw new Error("Empty response body");
            }

            const parsed = JSON.parse(text);
            if (!isValidJoinResponsePayload(parsed)) {
                throw new Error("Invalid API response format");
            }

            const { result, body } = parsed;

            if (result.resultCode !== 200) {
                setError("가입하지 못했어요. 입력한 내용을 다시 확인해 주세요.");
                return;
            }

            setDoneMessage(body || "이제 로그인할 수 있어요.");
        } catch (error) {
            logWarn("Join request error", error);
            setError("가입하는 중에 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.");
        }
    };

    return (
        <div className="mx-auto w-full max-w-md px-4 pb-16 pt-6 md:pt-14">
            <h1 className={`${uiTokenStyles.heading.page} mb-6`}>회원가입</h1>
            {doneMessage ? (
                <NoticePanel title="가입했어요" description={doneMessage}>
                    <button
                        type="button"
                        className={uiTokenStyles.button.primary}
                        onClick={() => router.push("/login")}
                    >
                        로그인하기
                    </button>
                </NoticePanel>
            ) : (
                <form
                    id="signup-form"
                    method="post"
                    action={`${BASE_URL}/join`}
                    className="space-y-5"
                    onSubmit={handleSubmit}
                >
                    <TextField
                        label="닉네임"
                        name="name"
                        autoComplete="nickname"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        error={name && !isValidName(name) ? "한글, 영문, 숫자와 _ - 만 쓸 수 있어요." : null}
                    />
                    <TextField
                        label="이메일"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        error={email && !isValidEmail(email) ? "이메일 주소를 끝까지 적어 주세요." : null}
                    />
                    <div>
                        <TextField
                            label="비밀번호"
                            name="password"
                            type={isPasswordShown ? "text" : "password"}
                            autoComplete="new-password"
                            aria-describedby="password-rules"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            action={
                                <button
                                    type="button"
                                    className="-mb-1.5 min-h-[44px] px-2 text-[15px] text-navy underline underline-offset-4"
                                    onClick={() => setIsPasswordShown(!isPasswordShown)}
                                >
                                    비밀번호 {isPasswordShown ? "가리기" : "보기"}
                                </button>
                            }
                        />
                        <ul id="password-rules" className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[15px]">
                            {PASSWORD_RULES.map(({ label, test }) => {
                                const isMet = test(password);
                                return (
                                    <li key={label} className={isMet ? "font-semibold text-navy" : "text-muted"}>
                                        <span aria-hidden="true">{isMet ? "✓" : "○"} </span>
                                        {label}
                                        <span className="sr-only">{isMet ? " 충족" : " 필요"}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                    {error && (
                        <p role="alert" className="text-[15px] text-danger">
                            {error}
                        </p>
                    )}
                    <button
                        type="submit"
                        id="submit-button"
                        className={`${uiTokenStyles.button.primary} w-full`}
                        disabled={!isValid}
                    >
                        가입하기
                    </button>
                </form>
            )}
        </div>
    );
}

export default JoinForm;
