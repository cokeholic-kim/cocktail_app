"use client";

import MemberPageLink from "@/app/(common)/components/MemberPageLink";
import { DataStateNotice, NoticePanel } from "@/app/(common)/components/dataStateNotice";
import LoadOnScroll from "@/app/(common)/components/LoadOnScroll";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useApiBody } from "@/app/(common)/useApiBody";
import { newDrinkPath, type DrinkPage } from "../drink";
import DrinkCard from "../DrinkCard";

interface DrinkChunkProps {
    page: number;
    filter: string;
    /** 찾는 말. 없으면 빈 문자열 */
    keyword: string;
    /** 마지막으로 보이는 쪽일 때만 있음 */
    onMore?: () => void;
}

/** 서버가 나눠 보내는 술 목록의 한 쪽 */
export default function DrinkChunk({ page, filter, keyword, onMore }: DrinkChunkProps) {
    const result = useApiBody<DrinkPage>(`/drink/getAll?page=${page}${filter}`);

    if (!result?.ok) {
        return (
            <div className="col-span-full">
                <DataStateNotice state={result ? "error" : "loading"} pageLabel="술" />
            </div>
        );
    }
    if (page === 1 && result.data.drinks.length === 0) {
        return (
            <div className="col-span-full">
                <NoticePanel
                    title={keyword ? `‘${keyword}’ 술은 아직 없어요` : "이 종류의 술은 아직 없어요"}
                    description="마셔 본 술이라면 직접 올리고 첫 노트를 남겨 주세요."
                >
                    <MemberPageLink href={newDrinkPath(keyword)} reason="drink" className={uiTokenStyles.button.primary}>
                        이 술 올리기
                    </MemberPageLink>
                </NoticePanel>
            </div>
        );
    }
    return (
        <>
            {result.data.drinks.map((drink) => (
                <DrinkCard key={drink.id} drink={drink} />
            ))}
            {onMore && result.data.hasMore && <LoadOnScroll onNear={onMore} />}
        </>
    );
}
