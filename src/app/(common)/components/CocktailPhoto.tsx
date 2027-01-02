import Image from "next/image";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { findPhotoCredit } from "@/app/(common)/photoCredits";

/** 상세 화면의 큰 사진. 출처를 밝혀야 하는 사진이면 아래에 함께 적음 */
export default function CocktailPhoto({ cocktail }: { cocktail: Cocktail }) {
    const credit = findPhotoCredit(cocktail.imagePath);

    return (
        <figure className="min-w-0">
            <Image
                src={cocktail.imagePath}
                alt={cocktail.cocktailName}
                width={1200}
                height={900}
                className="max-h-[420px] w-full rounded-md object-cover"
            />
            {credit && (
                <figcaption className="mt-1 text-[15px] text-muted">
                    사진{" "}
                    <a href={credit.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                        {credit.author}, 위키미디어 공용
                    </a>
                    {" · "}
                    <a href={credit.licenseUrl} target="_blank" rel="license noreferrer" className="underline underline-offset-4">
                        {credit.license}
                    </a>
                    {" · "}
                    {credit.change}
                </figcaption>
            )}
        </figure>
    );
}
