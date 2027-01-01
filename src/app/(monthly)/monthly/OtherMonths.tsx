import Link from "next/link";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { drinkDetailPath, drinkFacts } from "@/app/(drinks)/drink";
import DrinkPicture from "@/app/(drinks)/DrinkPicture";
import { fullMonthLabel, monthLabel, type MonthlyPick } from "../monthly";
import MonthSeal from "../MonthSeal";

/** 다음 달 술을 미리 알려 줌 */
export function NextMonth({ pick }: { pick: MonthlyPick }) {
    return (
        <section aria-labelledby="next-title" className={`${uiTokenStyles.layout.gutter} pt-10 md:pt-14`}>
            <div className="flex items-center gap-5 rounded-md border-[1.5px] border-line p-4 md:gap-8 md:p-6">
                <DrinkPicture drink={pick.drink} className="h-32 w-[72px] shrink-0 text-ink md:h-40 md:w-24" />
                <div className="min-w-0">
                    <h2 id="next-title" className={uiTokenStyles.heading.section}>
                        {monthLabel(pick.month)}에는 {pick.drink.name}
                    </h2>
                    <p className="mt-0.5 text-[15px] text-muted">{drinkFacts(pick.drink)}</p>
                    <p className="mt-2 max-w-[40em]">미리 구해 두면 {monthLabel(pick.month)} 1일부터 함께 마실 수 있어요.</p>
                    <Link href={drinkDetailPath(pick.drink.id)} className={`${uiTokenStyles.button.text} font-semibold`}>
                        어떤 술인지 보기
                    </Link>
                </div>
            </div>
        </section>
    );
}

/** 지난달까지 함께 마신 술. 순위 대신 내가 함께한 달을 표시함 */
export function PastMonths({ picks }: { picks: MonthlyPick[] }) {
    return (
        <section className={`${uiTokenStyles.layout.gutter} pt-10 md:pt-14`}>
            <h2 className={uiTokenStyles.heading.section}>지금까지 함께 마신 술</h2>
            <p className="mb-5 mt-1 text-muted">지난달 술에도 언제든 노트를 남길 수 있어요.</p>
            <ul className="grid gap-3.5 md:grid-cols-3 md:gap-5">
                {picks.map(({ month, drink, isJoined }) => (
                    <li key={month} className="min-w-0">
                        <Link href={drinkDetailPath(drink.id)} className="group flex h-full items-center gap-4 rounded-md bg-okbit p-4">
                            <MonthSeal month={month} className="h-14 w-16 shrink-0 text-xl" />
                            <span className="min-w-0">
                                <span className="block text-[15px] text-muted">{fullMonthLabel(month)}</span>
                                <span className={`${uiTokenStyles.card.title} block break-words group-hover:text-seokganju`}>{drink.name}</span>
                                <span className="block text-[15px]">
                                    {drink.noteCount > 0 ? `노트 ${drink.noteCount}개` : "첫 노트를 기다려요"}
                                    {isJoined && <span className="ml-2 font-semibold text-seokganju">나도 함께했어요</span>}
                                </span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
