"use client"

import { BASE_URL } from "@/app/(common)/common";
import { useLoginContext } from "@/app/(context)/LoginContext";
import TextField from "@/app/(common)/components/TextField";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { logWarn, logInfo } from "@/app/(common)/safeLogger";

type LoginPayload = {
    username: string;
    password: string;
};

function trimText(value: string): string {
    return value.trim();
}

function buildLoginPayload(formData: FormData): LoginPayload {
    return {
        username: trimText(String(formData.get("username") ?? "")),
        password: trimText(String(formData.get("password") ?? "")),
    };
}

function isSafeLoginPayload(payload: LoginPayload): boolean {
    return payload.username.length >= 3 && payload.password.length >= 8;
}

function extractSafeErrorMessage(rawValue: string | null): string {
    if (!rawValue) {
        return "로그인하는 중에 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.";
    }

    const decoded = safeDecodeURIComponent(rawValue);
    const sanitized = decoded
        .replace(/[\r\n]/g, " ")
        .slice(0, 100);

    return /token|password|secret|credential|session/i.test(sanitized)
        ? "로그인하는 중에 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요."
        : sanitized;
}

function safeDecodeURIComponent(value: string): string {
    try {
        return decodeURIComponent(value);
    } catch {
        return "로그인하는 중에 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.";
    }
}

const SOCIAL_LOGINS = [
    { provider: "naver", label: "네이버로 로그인", icon: "/assets/naver_icon.png", className: "bg-[#03c75a] text-ink" },
    {
        provider: "google",
        label: "구글로 로그인",
        icon: "/assets/google_icon.png",
        className: "border-[1.5px] border-line-strong bg-white text-ink",
    },
];

function LoginForm() {
    const router = useRouter();
    const { setIsLogin } = useLoginContext();
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        const payload = buildLoginPayload(new FormData(e.currentTarget));

        if (!isSafeLoginPayload(payload)) {
            logInfo("Login validation failed");
            setError("이메일과 8자 이상의 비밀번호를 입력해 주세요.");
            return;
        }

        try {
            const response = await fetch(`${BASE_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
                credentials: "include",
            });

            if (response.ok) {
                setIsLogin(true);
                router.push("/");
            } else if (response.status === 404) {
                setError("로그인 기능을 준비하고 있어요. 칵테일과 재료는 로그인 없이 볼 수 있어요.");
            } else if (response.status >= 500) {
                logWarn("Login request failed with server error", response.status);
                setError("로그인하는 중에 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.");
            } else {
                setError("이메일이나 비밀번호가 맞지 않아요. 다시 확인해 주세요.");
            }
        } catch (error) {
            logWarn("Login request error", error);
            setError("로그인하는 중에 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.");
        }
    };

    useEffect(() => {
        // 소셜 로그인에 실패하면 서버가 주소의 error에 이유를 담아 돌려보냄
        const socialError = new URLSearchParams(window.location.search).get("error");
        if (socialError) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setError(extractSafeErrorMessage(socialError));
        }
    }, []);

    return (
        <div className="mx-auto w-full max-w-md px-4 pb-16 pt-6 md:pt-14">
            <h1 className={`${uiTokenStyles.heading.page} mb-6`}>로그인</h1>
            <form className="space-y-5" onSubmit={handleSubmit}>
                <TextField label="이메일" name="username" autoComplete="username" inputMode="email" />
                <TextField label="비밀번호" name="password" type="password" autoComplete="current-password" />
                {error && (
                    <p role="alert" className="text-[15px] text-danger">
                        {error}
                    </p>
                )}
                <button type="submit" className={`${uiTokenStyles.button.primary} w-full`}>
                    로그인
                </button>
            </form>
            <div className="mt-8 space-y-3 border-t border-line pt-8">
                {SOCIAL_LOGINS.map(({ provider, label, icon, className }) => (
                    <button
                        key={provider}
                        type="button"
                        onClick={() => {
                            window.location.href = `${BASE_URL}/oauth2/authorization/${provider}`;
                        }}
                        className={`flex min-h-[52px] w-full items-center justify-center gap-3 rounded-md font-semibold ${className}`}
                    >
                        <Image src={icon} alt="" width={28} height={28} className="h-7 w-7 object-contain" />
                        {label}
                    </button>
                ))}
            </div>
            <p className="mt-6">
                아직 계정이 없나요?{" "}
                <Link href="/join" className={`${uiTokenStyles.button.text} font-semibold text-navy`}>
                    회원가입
                </Link>
            </p>
        </div>
    );
}

export default LoginForm;
