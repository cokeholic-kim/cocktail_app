import Image from "next/image";
import type { Drink } from "@/app/(cocktails)/typeinterface";
import GlassDrawing from "./GlassDrawing";

// 이미지가 없는 칵테일에 API가 보내는 기본 그림
const DEFAULT_IMAGE = "/assets/questionMark.png";

export const hasPhoto = (imagePath: string) => Boolean(imagePath) && imagePath !== DEFAULT_IMAGE;

/** 등록된 사진이 있으면 사진을, 없으면 잔 그림을 보여 줌 */
export default function CocktailPicture({ cocktail, className }: { cocktail: Drink; className: string }) {
    if (hasPhoto(cocktail.imagePath)) {
        return (
            <Image
                src={cocktail.imagePath}
                alt=""
                width={400}
                height={300}
                className={`rounded-md object-cover ${className}`}
            />
        );
    }
    return <GlassDrawing cocktail={cocktail} className={className} />;
}
