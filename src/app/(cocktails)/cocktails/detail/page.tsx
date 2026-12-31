"use client";

import { Suspense } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { DetailNotice } from "@/app/(common)/components/detailNotice";
import { useApiBody } from "@/app/(common)/useApiBody";

function CocktailDetail() {
    const name = useSearchParams().get("name") ?? "";
    const result = useApiBody<Cocktail>(`/cocktail/getDetail?name=${encodeURIComponent(name)}`);

    if (!result?.ok) {
        return <DetailNotice result={result} pageLabel={name || "칵테일"} />;
    }

    const cocktail = result.data;

    return (
        <div className="text-black">
            <div className="w-full h-96 relative -mb-8 -z-10">
                <div className="absolute inset-0 bg-slate-300 flex items-center justify-center">
                    <Image
                        src={cocktail.imagePath}
                        alt={cocktail.cocktailName}
                        width={400}
                        height={300}
                        className="rounded-t-lg w-full h-full object-contain"
                    />
                </div>
            </div>
            <div className="rounded-t-3xl border-black bg-slate-50 overflow-hidden p-5 mb-5">
                <h1 className="text-4xl mb-3">{cocktail.cocktailName}</h1>
                <p className="text-blue-600/50">Proof: {cocktail.proof}</p>
                <div className="md:min-h-40 min-h-28">
                    <p>{cocktail.description}</p>
                </div>
                <p className="mb-3">Glass: {cocktail.glass}</p>
                <p className="mb-3">Method: {cocktail.method}</p>
                <p className="mb-3">Garnish: {cocktail.garnish}</p>
            </div>
            <div className="border-black bg-slate-50 overflow-hidden p-5">
                <h1 className="text-4xl mb-3">Ingredients</h1>
                <ul>
                    {cocktail.ingredients.map((ingredient) => (
                        <li className="flex mb-3 h-20 items-center justify-between" key={ingredient.ingredientName}>
                            <div className="inset-0 w-20 h-full border-4 border-indigo-400 rounded-full overflow-hidden">
                                <Image
                                    src={ingredient.imagePath}
                                    alt={ingredient.ingredientName}
                                    width={50}
                                    height={50}
                                    className="w-full h-full object-contain"
                                />
                            </div>
                            <p>{ingredient.ingredientName}</p>
                            <p>{ingredient.volume} {ingredient.unit}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function CocktailDetailPage() {
    return (
        <Suspense fallback={<DetailNotice result={null} pageLabel="칵테일" />}>
            <CocktailDetail />
        </Suspense>
    );
}
