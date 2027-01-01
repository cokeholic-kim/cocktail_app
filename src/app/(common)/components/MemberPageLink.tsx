"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { loginPath, type LoginReason } from "@/app/(common)/loginPath";
import { useLoginContext } from "@/app/(context)/LoginContext";

interface MemberPageLinkProps {
    href: string;
    reason: LoginReason;
    className: string;
    children: ReactNode;
}

/** 회원만 쓰는 화면으로 가는 링크. 로그인하지 않았으면 로그인 화면으로 바로 가고, 마치면 그 화면으로 이어짐 */
export default function MemberPageLink({ href, reason, className, children }: MemberPageLinkProps) {
    const router = useRouter();
    const { isChecking, isLogin } = useLoginContext();

    return (
        <Link
            href={href}
            className={className}
            onNavigate={(event) => {
                if (!isChecking && !isLogin) {
                    event.preventDefault();
                    router.push(loginPath(reason, href));
                }
            }}
        >
            {children}
        </Link>
    );
}
