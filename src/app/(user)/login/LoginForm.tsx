"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BASE_URL } from "@/app/(common)/common";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";

// 주소의 error 값을 그대로 보여 주지 않고, 정해 둔 문구만 보여 줌
const ERRORS: Record<string, string> = {
    unavailable: "이 로그인은 아직 준비하고 있어요. 칵테일과 재료는 로그인 없이 볼 수 있어요.",
    cancelled: "로그인을 취소했어요.",
    expired: "로그인할 시간이 지났어요. 다시 시도해 주세요.",
    failed: "로그인하는 중에 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.",
};

// 로그인이 필요한 단추를 누르고 온 사람에게 보여 줄 말
const REASONS: Record<string, string> = {
    favorite: "로그인하면 칵테일을 찜하고 나중에 모아 볼 수 있어요.",
    note: "로그인하면 마셔 본 술에 노트를 남기고 다른 사람의 노트에 반응할 수 있어요.",
    drink: "로그인하면 마셔 본 술을 올리고 첫 노트를 남길 수 있어요.",
    recipe: "로그인하면 레시피를 올리고 다른 사람의 레시피에 반응을 남길 수 있어요.",
};

const SOCIAL_LOGINS = [
    { provider: "naver", label: "네이버로 로그인", icon: "/assets/naver_icon.png", className: "bg-[#03c75a] text-ink" },
    {
        provider: "google",
        label: "구글로 로그인",
        icon: "/assets/google_icon.png",
        className: "border-[1.5px] border-line-strong bg-white text-ink",
    },
];

// 네이버 검수를 통과하기 전에는 앱에 등록된 계정만 로그인돼서, 처음 온 사람이 막히지 않게 버튼을 숨김.
// 이미 네이버로 가입한 회원과 검수 담당자는 /login?with=naver 로 들어옴. 통과하면 true 로 바꿈
const IS_NAVER_OPEN = false;

function LoginForm() {
    const params = useSearchParams();
    const isNaverShown = IS_NAVER_OPEN || params.get("with") === "naver";
    const logins = SOCIAL_LOGINS.filter(({ provider }) => provider !== "naver" || isNaverShown);
    const errorCode = params.get("error");
    const returnTo = params.get("returnTo");
    const query = returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : "";
    const error = errorCode ? (ERRORS[errorCode] ?? ERRORS.failed) : null;

    return (
        <div className="mx-auto w-full max-w-md px-4 pb-16 pt-6 md:pt-14">
            <h1 className={uiTokenStyles.heading.page}>로그인</h1>
            <p className="mb-6 mt-2">
                {REASONS[params.get("from") ?? ""] ?? "로그인하면 가진 재료와 찜한 칵테일을 어느 기기에서나 볼 수 있어요."}
            </p>
            {error && (
                <p role="alert" className="mb-5 text-danger">
                    {error}
                </p>
            )}
            <div className="space-y-3">
                {logins.map(({ provider, label, icon, className }) => (
                    <a
                        key={provider}
                        href={`${BASE_URL}/oauth2/authorization/${provider}${query}`}
                        className={`flex min-h-[52px] w-full items-center justify-center gap-3 rounded-md font-semibold ${className}`}
                    >
                        <Image src={icon} alt="" width={28} height={28} className="h-7 w-7 object-contain" />
                        {label}
                    </a>
                ))}
            </div>
            <p className="mt-6 text-[15px] text-muted">
                처음이면 닉네임만 정하고 바로 가입돼요. 이메일, 이름, 비밀번호는 저장하지 않아요.{" "}
                <Link href="/privacy" className="text-ink underline underline-offset-4">
                    개인정보 안내
                </Link>
            </p>
        </div>
    );
}

export default LoginForm;
