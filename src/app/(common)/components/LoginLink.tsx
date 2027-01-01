"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { loginPath, loginPathFromHere, type LoginReason } from "@/app/(common)/loginPath";

interface LoginLinkProps {
    reason?: LoginReason;
    className: string;
    children: ReactNode;
}

/** 로그인을 마치면 누른 화면으로 돌아옴 */
export default function LoginLink({ reason, className, children }: LoginLinkProps) {
    const router = useRouter();

    return (
        <Link
            href={loginPath(reason)}
            className={className}
            // 새 탭으로 열 때는 불리지 않음. 화면을 미리 만들 때는 주소의 쿼리를 알 수 없어 누를 때 붙임
            onNavigate={(event) => {
                event.preventDefault();
                router.push(loginPathFromHere(reason));
            }}
        >
            {children}
        </Link>
    );
}
