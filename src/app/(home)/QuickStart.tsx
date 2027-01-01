import Link from "next/link";
import type { IconType } from "react-icons";
import { LuCitrus, LuRabbit } from "react-icons/lu";
import { TbBottle } from "react-icons/tb";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";

const ACTIONS: { href: string; Icon: IconType; title: string; description: string }[] = [
    { href: "/myingredients", Icon: LuCitrus, title: "재료로 찾기", description: "집에 있는 걸로 만들 수 있는 칵테일" },
    { href: "/today", Icon: LuRabbit, title: "오늘의 한 잔", description: "몇 가지만 답하면 골라 드려요" },
    { href: "/drinks", Icon: TbBottle, title: "마셔 본 술 기록", description: "별점과 느낌을 남기고 나눠요" },
];

/** 처음 온 사람이 할 수 있는 일 세 가지 */
export default function QuickStart() {
    return (
        <nav aria-label="술래에서 할 수 있는 일" className={`${uiTokenStyles.layout.gutter} pt-5 md:pt-7`}>
            <ul className="grid grid-cols-3 gap-2.5 md:gap-5">
                {ACTIONS.map(({ href, Icon, title, description }) => (
                    <li key={href} className="min-w-0">
                        <Link
                            href={href}
                            className="flex h-full flex-col items-center gap-1.5 rounded-md border-[1.5px] border-line-strong px-1.5 py-3.5 text-center hover:border-ink md:flex-row md:gap-4 md:px-5 md:text-left"
                        >
                            <Icon aria-hidden="true" className="h-7 w-7 shrink-0 text-seokganju md:h-8 md:w-8" />
                            <span className="min-w-0">
                                <span className="block text-[15px] font-semibold leading-snug md:text-lg">{title}</span>
                                <span className="hidden text-[15px] text-muted md:block">{description}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
