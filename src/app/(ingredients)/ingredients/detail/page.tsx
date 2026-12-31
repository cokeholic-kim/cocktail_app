"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { DetailNotice } from "@/app/(common)/components/detailNotice";
import { cocktailDetailPath } from "@/app/(common)/detailPaths";
import { useApiBody } from "@/app/(common)/useApiBody";
import type { Ingredient } from "../page";

function IngredientDetail() {
    const name = useSearchParams().get("name") ?? "";
    const result = useApiBody<Ingredient>(`/ingredient/getDetail?name=${encodeURIComponent(name)}`);

    if (!result?.ok) {
        return <DetailNotice result={result} pageLabel={name || "재료"} />;
    }

    const ingredient = result.data;

    return (
        <div className="text-black">
            <div className="w-full h-96 relative -mb-8 -z-10">
                <div className="absolute inset-0 bg-slate-300 flex items-center justify-center">
                    <Image
                        src={ingredient.imagePath}
                        alt={ingredient.ingredientName}
                        width={400}
                        height={300}
                        className="rounded-t-lg w-full h-full object-contain"
                    />
                </div>
            </div>
            <div className="rounded-t-3xl border-black bg-slate-50 overflow-hidden p-5 mb-5">
                <h1 className="text-4xl mb-3">{ingredient.ingredientName}</h1>
                <p className="text-blue-600/50">{ingredient.category}</p>
                <div className="md:min-h-40 min-h-28">
                    <p>{ingredient.enName}</p>
                </div>
            </div>
            <div className="border-black bg-slate-50 overflow-hidden p-5">
                <h1 className="text-4xl mb-3">Used Cocktail</h1>
                <ul>
                    {ingredient.usedCocktail?.map((cocktail) => (
                        <li className="flex mb-3 h-20 items-center" key={cocktail.cocktailName}>
                            <div className="inset-0 w-20 h-full border-4 border-indigo-400 rounded-full overflow-hidden">
                                <Image
                                    src={cocktail.imagePath}
                                    alt={cocktail.cocktailName}
                                    width={50}
                                    height={50}
                                    className="w-full h-full object-contain"
                                />
                            </div>
                            <Link href={cocktailDetailPath(cocktail.cocktailName)}>
                                <p className="ml-5 text-base">{cocktail.cocktailName}</p>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function IngredientDetailPage() {
    return (
        <Suspense fallback={<DetailNotice result={null} pageLabel="재료" />}>
            <IngredientDetail />
        </Suspense>
    );
}
