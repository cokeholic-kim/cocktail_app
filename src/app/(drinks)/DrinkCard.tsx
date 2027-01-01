import Link from "next/link";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { drinkDetailPath, drinkFacts, type Drink } from "./drink";
import DrinkPicture from "./DrinkPicture";
import Stars from "./Stars";

export default function DrinkCard({ drink }: { drink: Drink }) {
    return (
        <Link href={drinkDetailPath(drink.id)} className="group flex min-w-0 flex-col gap-3">
            <span className={`${uiTokenStyles.card.picture} relative text-ink`}>
                <DrinkPicture drink={drink} className="h-[152px] w-auto md:h-[176px]" />
                {drink.kind === "KOREAN" && (
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-seokganju px-2.5 py-0.5 text-sm font-semibold text-white">
                        우리 술
                    </span>
                )}
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
                <span className={`${uiTokenStyles.card.title} break-words group-hover:text-seokganju`}>{drink.name}</span>
                <span className={uiTokenStyles.card.description}>{drinkFacts(drink)}</span>
                {drink.rating === null ? (
                    <span className={uiTokenStyles.card.description}>첫 노트를 기다려요</span>
                ) : (
                    <span className="flex flex-wrap items-center gap-x-1.5 text-[15px]">
                        <Stars rating={drink.rating} className="h-[18px] w-[18px]" />
                        <span className="font-semibold">{drink.rating}</span>
                        <span className="text-muted">노트 {drink.noteCount}개</span>
                    </span>
                )}
            </span>
        </Link>
    );
}
