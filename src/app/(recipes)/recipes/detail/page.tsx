"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { hasPhoto } from "@/app/(common)/components/CocktailPicture";
import ConfirmButton from "@/app/(common)/components/ConfirmButton";
import { DetailNotice } from "@/app/(common)/components/detailNotice";
import { FirstContentSlot } from "@/app/(common)/components/FirstContent";
import LabeledGlass from "@/app/(common)/components/LabeledGlass";
import { IngredientList, Steps } from "@/app/(common)/components/RecipeParts";
import MemberLink from "@/app/(common)/components/MemberLink";
import ShareButton from "@/app/(common)/components/ShareButton";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { cocktailDetailPath } from "@/app/(common)/detailPaths";
import { glassLabel, methodLabel, proofLabel } from "@/app/(common)/drinkLabels";
import { postApi } from "@/app/(common)/memberApi";
import { timeLabel } from "@/app/(common)/timeLabel";
import { clearApiCache, useApiBody } from "@/app/(common)/useApiBody";
import { usePageTitle } from "@/app/(common)/usePageTitle";
import TasteSummaryNote from "@/app/(tasting)/TasteSummaryNote";
import CommentSection from "@/app/(community)/CommentSection";
import ReportButton from "@/app/(community)/ReportButton";
import { recipeDetailPath, recipeEditPath, remixRecipePath, type Recipe } from "../../recipe";
import RemixedRecipes from "../../RemixedRecipes";
import ReactionButtons from "./ReactionButtons";

function BaseRecipe({ base }: { base: NonNullable<Recipe["base"]> }) {
    return (
        <p className="mt-3 border-l-4 border-seokganju bg-white px-4 py-2">
            <Link
                href={base.recipeId === null ? cocktailDetailPath(base.cocktailName) : recipeDetailPath(base.recipeId)}
                className={`${uiTokenStyles.button.text} font-semibold`}
            >
                {base.cocktailName}
            </Link>{" "}
            {base.nickName && `(${base.nickName}) `}
            레시피를 바꿔 만들었어요.
        </p>
    );
}

/** 쓴 사람에게만 보이는 단추 */
function OwnerActions({ recipe }: { recipe: Recipe }) {
    const router = useRouter();

    const remove = async () => {
        const result = await postApi("/recipe/delete", { id: recipe.id });
        if (result.ok) {
            clearApiCache();
            router.replace("/my/recipes");
        }
        return result.ok;
    };

    return (
        <>
            <Link href={recipeEditPath(recipe.id)} className={uiTokenStyles.button.secondary}>
                고치기
            </Link>
            <ConfirmButton
                label="지우기"
                question="사진과 받은 반응도 함께 지워지고 되돌릴 수 없어요."
                confirmLabel="레시피 지우기"
                onConfirm={remove}
            />
        </>
    );
}

function RecipeDetail() {
    const id = Number(useSearchParams().get("id")) || 0;
    const result = useApiBody<Recipe>(`/recipe/getDetail?id=${id}`);

    usePageTitle(result?.data && `${result.data.cocktailName} 레시피`);

    if (!result?.ok) {
        return <DetailNotice result={result} name="레시피" listPath="/recipes" listLabel="모두의 레시피" />;
    }

    const recipe = result.data;
    const facts = [
        ["예상 도수", proofLabel(recipe.proof)],
        ["잔", glassLabel(recipe.glass)],
        ["방법", methodLabel(recipe.method)],
        ["가니시", recipe.garnish],
    ].filter(([, value]) => value);

    return (
        <article key={recipe.id}>
            <div
                className={`${uiTokenStyles.layout.gutter} grid items-center gap-x-14 gap-y-4 bg-okbit pb-7 pt-3 md:grid-cols-2 md:py-10`}
            >
                <div className="min-w-0 md:order-2">
                    <Link href="/recipes" className={`${uiTokenStyles.button.text} text-ink`}>
                        모두의 레시피
                    </Link>
                    <h1 className="mt-1 break-words font-display text-[34px] font-semibold leading-tight md:text-5xl">
                        {recipe.cocktailName}
                    </h1>
                    <p className="mt-1.5">
                        <MemberLink nickName={recipe.nickName} />
                        <span className="ml-2.5 text-muted">{timeLabel(recipe.createdAt)}</span>
                    </p>
                    {!recipe.isPublic && <p className="mt-2 font-semibold text-seokganju">임시 저장한 글이라 나만 볼 수 있어요.</p>}
                    {recipe.isHidden && (
                        <p className="mt-2 font-semibold text-danger">
                            {recipe.isMine
                                ? "신고로 가려졌어요. 관리자가 확인할 때까지 나만 볼 수 있어요."
                                : "가려진 글이에요. 쓴 사람과 관리자만 볼 수 있어요."}
                        </p>
                    )}
                    {recipe.base && <BaseRecipe base={recipe.base} />}
                    <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5">
                        {facts.map(([label, value]) => (
                            <div key={label} className="contents">
                                <dt className="text-muted">{label}</dt>
                                <dd className="min-w-0 break-words font-semibold">{value}</dd>
                            </div>
                        ))}
                    </dl>
                    {recipe.isPublic && !recipe.isHidden && <TasteSummaryNote target={{ target: "RECIPE", recipeId: recipe.id }} />}
                    {recipe.isMine && recipe.isPublic && (
                        <p className="mt-4 font-semibold">
                            좋아요 {recipe.likeCount}, 찜 {recipe.favoriteCount}, 만들어 본 사람 {recipe.madeCount}
                        </p>
                    )}
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                        {!recipe.isMine && !recipe.isHidden && (
                            <>
                                <ReactionButtons recipe={recipe} />
                                <Link href={remixRecipePath(recipe.id)} className={uiTokenStyles.button.secondary}>
                                    바꿔 만들기
                                </Link>
                            </>
                        )}
                        {recipe.isPublic && !recipe.isHidden && (
                            <ShareButton title={recipe.cocktailName} path={recipeDetailPath(recipe.id)} />
                        )}
                        {recipe.isMine && <OwnerActions recipe={recipe} />}
                        {!recipe.isMine && !recipe.isHidden && (
                            <>
                                <a href="#reaction" className={uiTokenStyles.button.text}>
                                    만들어 봤어요
                                </a>
                                <ReportButton target={{ recipeId: recipe.id }} />
                            </>
                        )}
                    </div>
                </div>
                {hasPhoto(recipe.imagePath) ? (
                    <Image
                        src={recipe.imagePath}
                        alt={recipe.cocktailName}
                        width={640}
                        height={480}
                        className="max-h-[420px] w-full rounded-md object-contain"
                    />
                ) : (
                    <LabeledGlass cocktail={recipe} className="mx-auto w-full max-w-[600px]" />
                )}
            </div>
            <div className={`${uiTokenStyles.layout.gutter} grid gap-x-16 gap-y-10 py-8 md:grid-cols-2 md:py-14`}>
                <IngredientList ingredients={recipe.ingredients} />
                <Steps steps={(recipe.description ?? "").split("\n").filter((line) => line.trim())} />
            </div>
            {recipe.isPublic && !recipe.isHidden && (
                <>
                    <RemixedRecipes baseQuery={`baseRecipeId=${recipe.id}`} />
                    <CommentSection
                        target={{ target: "RECIPE", recipeId: recipe.id }}
                        kinds={recipe.isMine ? ["COMMENT", "MADE"] : ["MADE", "COMMENT"]}
                    />
                </>
            )}
        </article>
    );
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function RecipeDetailPage() {
    return (
        <Suspense fallback={<FirstContentSlot />}>
            <RecipeDetail />
        </Suspense>
    );
}
