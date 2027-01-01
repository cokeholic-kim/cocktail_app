"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import CocktailCard from "@/app/(home)/cocktailCard";
import { DataStateNotice, NoticePanel, resolveListState } from "@/app/(common)/components/dataStateNotice";
import LoginLink from "@/app/(common)/components/LoginLink";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useApiBody } from "@/app/(common)/useApiBody";
import { memberPath } from "@/app/(common)/detailPaths";
import { usePantry } from "@/app/(common)/usePantry";
import { useLoginContext } from "@/app/(context)/LoginContext";
import AccountActions from "./AccountActions";
import MyRecipeLinks from "./MyRecipeLinks";
import NickNameForm from "./NickNameForm";

function Favorites({ names }: { names: string[] }) {
    const cocktails = useApiBody<Cocktail[]>("/cocktail/getAll");
    const state = resolveListState(cocktails);

    if (names.length === 0) {
        return (
            <NoticePanel title="아직 찜한 칵테일이 없어요" description="마음에 드는 칵테일의 하트를 눌러 보세요.">
                <Link href="/cocktails" className={uiTokenStyles.button.primary}>
                    칵테일 보러 가기
                </Link>
            </NoticePanel>
        );
    }
    if (state !== "ready") {
        return <DataStateNotice state={state} pageLabel="칵테일" />;
    }
    return (
        <div className={uiTokenStyles.layout.grid}>
            {(cocktails?.data ?? [])
                .filter(({ cocktailName }) => names.includes(cocktailName))
                .map((cocktail) => (
                    <CocktailCard key={cocktail.cocktailName} cocktail={cocktail} />
                ))}
        </div>
    );
}

export default function MyPageContent() {
    const router = useRouter();
    const { isChecking, member, isEditor, isAdmin } = useLoginContext();
    const { owned } = usePantry();

    if (!member) {
        return (
            <div className={`${uiTokenStyles.layout.gutter} py-10`}>
                <h1 className={`${uiTokenStyles.heading.page} mb-5`}>내 정보</h1>
                {isChecking ? (
                    <DataStateNotice state="loading" pageLabel="내 정보" />
                ) : (
                    <NoticePanel title="로그인하면 볼 수 있어요">
                        <LoginLink className={uiTokenStyles.button.primary}>로그인하기</LoginLink>
                    </NoticePanel>
                )}
            </div>
        );
    }

    return (
        <div className={`${uiTokenStyles.layout.gutter} space-y-12 pb-16 pt-5 md:pt-10`}>
            <div>
                <h1 className={uiTokenStyles.heading.page}>{member.nickName}</h1>
                <p className="mt-1">
                    가진 재료 {owned.length}개{" "}
                    <Link href="/myingredients" className="ml-2 underline underline-offset-4">
                        재료로 찾기
                    </Link>
                </p>
                <Link href="/my/news" className={uiTokenStyles.button.text}>
                    소식함{member.hasNewReaction && <span className="ml-2 font-semibold text-seokganju">새 소식 있음</span>}
                </Link>
                {isEditor && (
                    <p className="mt-2 flex gap-5">
                        <Link href="/stories/mine" className={uiTokenStyles.button.text}>
                            내가 쓴 글
                        </Link>
                        {isAdmin && (
                            <Link href="/admin" className={uiTokenStyles.button.text}>
                                관리자 화면
                            </Link>
                        )}
                    </p>
                )}
            </div>
            <section>
                <h2 className={`${uiTokenStyles.heading.section} mb-4`}>찜한 칵테일 {member.favorites.length}개</h2>
                <Favorites names={member.favorites} />
            </section>
            <section>
                <h2 className={`${uiTokenStyles.heading.section} mb-4`}>만들어 본 잔</h2>
                <Link href="/my/tastings" className={uiTokenStyles.button.secondary}>
                    내 한 잔 기록 보기
                </Link>
            </section>
            <section>
                <h2 className={`${uiTokenStyles.heading.section} mb-4`}>마셔 본 술</h2>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                    <Link href={memberPath(member.nickName)} className={uiTokenStyles.button.secondary}>
                        내 테이스팅 노트 보기
                    </Link>
                    <Link href="/drinks" className={uiTokenStyles.button.text}>
                        술 노트 남기기
                    </Link>
                </div>
            </section>
            <MyRecipeLinks />
            <section className="max-w-md">
                <h2 className={`${uiTokenStyles.heading.section} mb-4`}>계정</h2>
                <NickNameForm key={member.nickName} nickName={member.nickName} />
                <AccountActions onLeft={() => router.push("/")} />
            </section>
        </div>
    );
}
