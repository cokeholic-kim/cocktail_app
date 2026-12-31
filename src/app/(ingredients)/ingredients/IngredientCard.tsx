import Link from "next/link";
import { IngredientDot } from "@/app/(common)/components/IngredientChip";
import { ingredientDetailPath } from "@/app/(common)/detailPaths";

interface IngredientCardProps {
    ingredientName: string;
    /** 이 재료를 쓰는 칵테일 수. 아직 모르면 비워 둠 */
    useCount?: number;
}

function IngredientCard({ ingredientName, useCount }: IngredientCardProps) {
    return (
        <Link
            href={ingredientDetailPath(ingredientName)}
            className="flex min-h-[56px] items-center gap-3 border-b border-line py-1.5 hover:text-brass-deep"
        >
            <IngredientDot name={ingredientName} className="h-6 w-6 border-[1.5px] border-navy" />
            <span className="min-w-0 flex-1 font-semibold">{ingredientName}</span>
            {useCount !== undefined && (
                <span className="shrink-0 text-sm text-muted">{useCount > 0 ? `칵테일 ${useCount}개` : "아직 없음"}</span>
            )}
        </Link>
    );
}

export default IngredientCard;
