"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import ConfirmButton from "@/app/(common)/components/ConfirmButton";
import { DetailNotice } from "@/app/(common)/components/detailNotice";
import { FirstContentSlot } from "@/app/(common)/components/FirstContent";
import MemberLink from "@/app/(common)/components/MemberLink";
import ShareButton from "@/app/(common)/components/ShareButton";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { liquorDetailPath } from "@/app/(common)/detailPaths";
import { fetchApiBody, type FetchResult } from "@/app/(common)/fetchUtils";
import { postApi } from "@/app/(common)/memberApi";
import { clearApiCache } from "@/app/(common)/useApiBody";
import { usePageTitle } from "@/app/(common)/usePageTitle";
import CommentSection from "@/app/(community)/CommentSection";
import ReportButton from "@/app/(community)/ReportButton";
import { useLoginContext } from "@/app/(context)/LoginContext";
import MonthlyLink from "@/app/(monthly)/MonthlyLink";
import { drinkDetailPath, drinkEditPath, drinkFacts, FLAVORS, type DrinkDetail } from "../../drink";
import DrinkPicture from "../../DrinkPicture";
import Stars from "../../Stars";
import DrinkNotes from "./DrinkNotes";

const FLAVOR_COUNT = 5;

/** 노트에서 많이 고른 향과 맛. 막대 길이는 노트를 남긴 사람 가운데 고른 사람의 비율 */
function TopFlavors({ flavors, noteCount }: { flavors: DrinkDetail["flavors"]; noteCount: number }) {
    return (
        <div className="mt-5 max-w-md">
            <h2 className="mb-1.5 font-semibold">많이 느낀 향과 맛</h2>
            <ul className="space-y-1.5">
                {flavors.slice(0, FLAVOR_COUNT).map(({ flavor, count }) => (
                    <li key={flavor} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-3">
                        <span>{FLAVORS[flavor] ?? flavor}</span>
                        <span className="h-3 overflow-hidden rounded-full bg-white">
                            <span
                                className="block h-full rounded-full bg-noerok"
                                style={{ width: `${Math.min(100, (count / Math.max(1, noteCount)) * 100)}%` }}
                            />
                        </span>
                        <span className="text-[15px]">{count}명</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function DrinkView({ detail, reload }: { detail: DrinkDetail; reload: () => Promise<void> }) {
    const router = useRouter();
    const { isAdmin } = useLoginContext();
    const { drink, flavors, myNote } = detail;

    const remove = async () => {
        const result = await postApi("/drink/delete", { id: drink.id });
        if (result.ok) {
            clearApiCache();
            router.replace("/drinks");
        }
        return result.ok;
    };

    return (
        <article>
            <div className={`${uiTokenStyles.layout.gutter} grid items-center gap-x-14 gap-y-5 bg-okbit pb-8 pt-3 md:grid-cols-[2fr_3fr] md:py-10`}>
                <DrinkPicture drink={drink} className="mx-auto h-[230px] w-auto max-w-full rounded-md text-ink md:h-[380px]" />
                <div className="min-w-0">
                    <Link href="/drinks" className={`${uiTokenStyles.button.text} text-ink`}>
                        술 노트
                    </Link>
                    <h1 className="mt-1 break-words font-display text-[32px] font-semibold leading-tight md:text-[44px]">{drink.name}</h1>
                    <p className="mt-1.5">{drinkFacts(drink)}</p>
                    {drink.rating === null ? (
                        <p className="mt-3 font-semibold">아직 노트가 없어요. 첫 노트를 남겨 주세요.</p>
                    ) : (
                        <p className="mt-3 flex flex-wrap items-center gap-x-2.5">
                            <Stars rating={drink.rating} className="h-7 w-7" />
                            <span className="text-2xl font-semibold">{drink.rating}</span>
                            <span>노트 {drink.noteCount}개</span>
                        </p>
                    )}
                    {drink.isHidden && (
                        <p className="mt-2 font-semibold text-danger">가려진 술이에요. 올린 사람과 관리자만 볼 수 있어요.</p>
                    )}
                    {drink.description && <p className="mt-4 max-w-[40em] whitespace-pre-line break-words">{drink.description}</p>}
                    {drink.liquorName && (
                        <Link href={liquorDetailPath(drink.liquorName)} className={`${uiTokenStyles.button.text} mt-2 font-semibold`}>
                            이 술의 이야기와 칵테일 보기
                        </Link>
                    )}
                    <MonthlyLink onlyDrinkId={drink.id} className="mt-4 max-w-md" />
                    {flavors.length > 0 && <TopFlavors flavors={flavors} noteCount={drink.noteCount} />}
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                        {!drink.isHidden && (
                            <>
                                <a href="#notes" className={uiTokenStyles.button.primary}>
                                    {myNote ? "내 노트 보기" : "노트 남기기"}
                                </a>
                                <ShareButton title={`${drink.name} 테이스팅 노트`} path={drinkDetailPath(drink.id)} />
                            </>
                        )}
                        {(drink.isMine || isAdmin) && (
                            <Link href={drinkEditPath(drink.id)} className={uiTokenStyles.button.secondary}>
                                술 정보 고치기
                            </Link>
                        )}
                        {drink.isMine && (
                            <ConfirmButton
                                label="지우기"
                                question="다른 회원의 노트나 댓글이 있으면 지울 수 없어요. 지우면 되돌릴 수 없어요."
                                confirmLabel="술 지우기"
                                onConfirm={remove}
                            />
                        )}
                        {!drink.isMine && !drink.isHidden && <ReportButton target={{ drinkId: drink.id }} />}
                    </div>
                    {drink.nickName && (
                        <p className="mt-3 text-[15px] text-muted">
                            <MemberLink nickName={drink.nickName} /> 님이 올렸어요.
                        </p>
                    )}
                </div>
            </div>
            {!drink.isHidden && (
                <>
                    <DrinkNotes drink={drink} myNote={myNote} onChanged={reload} />
                    <CommentSection
                        target={{ target: "DRINK", drinkId: drink.id }}
                        kinds={["COMMENT"]}
                        title="이야기 나누기"
                        description="어울리는 안주나 마시는 법, 비슷한 술처럼 궁금한 것을 물어보세요."
                    />
                </>
            )}
        </article>
    );
}

function DrinkLoader({ id }: { id: number }) {
    const [result, setResult] = useState<FetchResult<DrinkDetail> | null>(null);
    usePageTitle(result?.data && `${result.data.drink.name} 테이스팅 노트`);

    // 노트를 남기면 별점 평균과 많이 느낀 맛도 함께 바뀌어 다시 받음
    const load = useCallback(async () => {
        const loaded = await fetchApiBody<DrinkDetail>(`/drink/getDetail?id=${id}`);
        setResult((now) => (loaded.ok || !now?.ok ? loaded : now));
    }, [id]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
    }, [load]);

    return result?.ok ? (
        <DrinkView detail={result.data} reload={load} />
    ) : (
        <DetailNotice result={result} name="술" listPath="/drinks" listLabel="술 노트" />
    );
}

function DrinkDetailContent() {
    const id = Number(useSearchParams().get("id")) || 0;
    return <DrinkLoader key={id} id={id} />;
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function DrinkDetailPage() {
    return (
        <Suspense fallback={<FirstContentSlot />}>
            <DrinkDetailContent />
        </Suspense>
    );
}
