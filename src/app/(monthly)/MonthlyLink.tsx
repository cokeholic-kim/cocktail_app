"use client";

import Link from "next/link";
import { RiArrowRightSLine } from "react-icons/ri";
import { useApiBody } from "@/app/(common)/useApiBody";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { MONTHLY_API, MONTHLY_PATH, type Monthly } from "./monthly";
import MonthSeal from "./MonthSeal";

interface MonthlyLinkProps {
    /** 이 술이 이달의 우리 술일 때만 보여 줌 */
    onlyDrinkId?: number;
    className?: string;
}

/** 술을 둘러보는 화면에서 이달의 우리 술로 가는 줄. 정한 술이 없으면 자리도 만들지 않음 */
export default function MonthlyLink({ onlyDrinkId, className = "" }: MonthlyLinkProps) {
    const monthly = useApiBody<Monthly>(MONTHLY_API)?.data;
    const pick = monthly?.current;

    if (!pick || (onlyDrinkId !== undefined && pick.drink.id !== onlyDrinkId)) {
        return null;
    }
    return (
        <Link
            href={MONTHLY_PATH}
            className={`group flex items-center gap-3.5 rounded-md border-[1.5px] border-seokganju bg-white p-3 md:px-4 ${className}`}
        >
            <MonthSeal month={monthly.month} className="h-12 w-14 shrink-0 text-lg" />
            <span className="min-w-0 flex-1">
                <span className={`${uiTokenStyles.card.title} block group-hover:text-seokganju`}>
                    {onlyDrinkId === undefined ? `이달의 우리 술, ${pick.drink.name}` : "이달의 우리 술이에요"}
                </span>
                <span className={`${uiTokenStyles.card.description} block`}>같은 술을 마시고 서로의 노트를 나눠요.</span>
            </span>
            <RiArrowRightSLine aria-hidden="true" className="h-6 w-6 shrink-0" />
        </Link>
    );
}
