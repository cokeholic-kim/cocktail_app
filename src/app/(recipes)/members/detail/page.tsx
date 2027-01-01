"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { DataStateNotice, NoticePanel } from "@/app/(common)/components/dataStateNotice";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useApiBody } from "@/app/(common)/useApiBody";
import { usePageTitle } from "@/app/(common)/usePageTitle";
import NoteList from "@/app/(drinks)/NoteList";
import RecipeChunk from "../../RecipeChunk";

interface MemberProfile {
    nickName: string;
    recipeCount: number;
    likeCount: number;
    noteCount: number;
}

function MemberRecipes({ nickName }: { nickName: string }) {
    const [pageCount, setPageCount] = useState(1);

    return (
        <div className={uiTokenStyles.layout.grid}>
            {Array.from({ length: pageCount }, (_, index) => (
                <RecipeChunk
                    key={index}
                    page={index + 1}
                    filter={`&nickName=${encodeURIComponent(nickName)}`}
                    onMore={index + 1 === pageCount ? () => setPageCount(pageCount + 1) : undefined}
                />
            ))}
        </div>
    );
}

function MemberDetail() {
    const name = useSearchParams().get("nickName") ?? "";
    const result = useApiBody<MemberProfile>(`/member/getDetail?nickName=${encodeURIComponent(name)}`);
    usePageTitle(result?.data?.nickName);

    if (!result?.ok) {
        return (
            <div className={`${uiTokenStyles.layout.gutter} py-10`}>
                {result?.status === 400 ? (
                    <NoticePanel title="이 회원을 찾지 못했어요" description="닉네임을 바꿨거나 탈퇴했을 수 있어요.">
                        <Link href="/recipes" className={uiTokenStyles.button.primary}>
                            모두의 레시피 보기
                        </Link>
                    </NoticePanel>
                ) : (
                    <DataStateNotice state={result ? "error" : "loading"} pageLabel="회원 정보" />
                )}
            </div>
        );
    }

    const { nickName, recipeCount, likeCount, noteCount } = result.data;
    return (
        <>
            <div className={`${uiTokenStyles.layout.gutter} bg-okbit pb-8 pt-3 md:pb-10`}>
                <Link href="/recipes" className={`${uiTokenStyles.button.text} text-ink`}>
                    모두의 레시피
                </Link>
                <h1 className="mt-1 break-words font-display text-[32px] font-semibold leading-tight md:text-[44px]">{nickName}</h1>
                <p className="mt-2">
                    올린 레시피 {recipeCount}개, 받은 좋아요 {likeCount}개, 테이스팅 노트 {noteCount}개
                </p>
            </div>
            <div className={`${uiTokenStyles.layout.gutter} space-y-12 py-8 md:py-12`}>
                {noteCount > 0 && (
                    <section className="max-w-3xl">
                        <h2 className={`${uiTokenStyles.heading.section} mb-5`}>테이스팅 노트</h2>
                        <NoteList key={nickName} query={`nickName=${encodeURIComponent(nickName)}`} showDrink empty={null} />
                    </section>
                )}
                {recipeCount === 0 ? (
                    noteCount === 0 && <NoticePanel title="아직 공개한 레시피나 노트가 없어요" />
                ) : (
                    <section>
                        <h2 className={`${uiTokenStyles.heading.section} mb-5`}>레시피</h2>
                        <MemberRecipes key={nickName} nickName={nickName} />
                    </section>
                )}
            </div>
        </>
    );
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function MemberDetailPage() {
    return (
        <Suspense>
            <MemberDetail />
        </Suspense>
    );
}
