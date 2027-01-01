"use client";

import { Suspense } from "react";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import CocktailCard from "@/app/(home)/cocktailCard";
import { DataStateNotice, NoticePanel, resolveListState } from "@/app/(common)/components/dataStateNotice";
import FilterGroup from "@/app/(common)/components/FilterGroup";
import ListFallback from "@/app/(common)/components/ListFallback";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { findLiquorCocktails } from "@/app/(common)/liquorSwap";
import { useApiBody } from "@/app/(common)/useApiBody";
import { useLiquors } from "@/app/(common)/useLiquors";
import { useQueryState } from "@/app/(common)/useQueryState";
import MonthlyLink from "@/app/(monthly)/MonthlyLink";
import LiquorCard from "./LiquorCard";

const toOptions = (values: string[]) => [
    { value: "", label: "전체" },
    ...[...new Set(values)].map((value) => ({ value, label: value })),
];

function LiquorList() {
    const liquors = useLiquors();
    const cocktails = useApiBody<Cocktail[]>("/cocktail/getAll");
    const { params, update } = useQueryState();

    const all = liquors?.data ?? [];
    const kind = params.get("kind") ?? "";
    const area = params.get("area") ?? "";
    const found = all.filter((liquor) => (!kind || liquor.kind === kind) && (!area || liquor.area === area));
    const liquorCocktails = findLiquorCocktails(cocktails?.data ?? [], all);

    return (
        <div className={`${uiTokenStyles.layout.gutter} pb-16 pt-5 md:pt-10`}>
            <h1 className={uiTokenStyles.heading.page}>우리 술</h1>
            <p className="mb-5 mt-1 text-muted">술을 누르면 이야기와 그 술로 만드는 칵테일을 볼 수 있어요.</p>
            <MonthlyLink className="mb-6 max-w-3xl" />
            <DataStateNotice state={resolveListState(liquors)} pageLabel="우리 술" />
            {all.length > 0 && (
                <>
                    <div className="mb-5 flex flex-col gap-x-8 gap-y-2 md:mb-7 md:flex-row md:flex-wrap">
                        <FilterGroup
                            label="종류"
                            options={toOptions(all.map((liquor) => liquor.kind))}
                            selected={kind}
                            onSelect={(value) => update({ kind: value })}
                        />
                        <FilterGroup
                            label="지역"
                            options={toOptions(all.map((liquor) => liquor.area))}
                            selected={area}
                            onSelect={(value) => update({ area: value })}
                        />
                    </div>
                    <p role="status" className="mb-4 font-semibold">
                        우리 술 {found.length}가지
                    </p>
                    {found.length === 0 && (
                        <NoticePanel title="조건에 맞는 술이 없어요" description="종류나 지역을 바꿔 보세요.">
                            <button
                                type="button"
                                className={uiTokenStyles.button.primary}
                                onClick={() => update({ kind: "", area: "" })}
                            >
                                조건 모두 지우기
                            </button>
                        </NoticePanel>
                    )}
                    <ul className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 md:gap-5">
                        {found.map((liquor) => (
                            <li key={liquor.ingredientName} className="min-w-0">
                                <LiquorCard liquor={liquor} />
                            </li>
                        ))}
                    </ul>
                </>
            )}
            {liquorCocktails.length > 0 && (
                <section className="mt-14">
                    <h2 className={`${uiTokenStyles.heading.section} mb-5`}>우리 술로 만드는 칵테일</h2>
                    <div className={uiTokenStyles.layout.grid}>
                        {liquorCocktails.map((cocktail) => (
                            <CocktailCard key={cocktail.cocktailName} cocktail={cocktail} />
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function LiquorsPage() {
    return (
        <Suspense fallback={<ListFallback title="우리 술" description="술을 누르면 이야기와 그 술로 만드는 칵테일을 볼 수 있어요." />}>
            <LiquorList />
        </Suspense>
    );
}
