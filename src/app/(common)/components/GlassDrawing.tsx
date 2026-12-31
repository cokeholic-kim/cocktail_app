import { drawGlass } from "@/app/(common)/glassDrawing";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";

interface GlassDrawingProps {
    cocktail: Pick<Cocktail, "glass" | "ingredients" | "garnish">;
    /** 선 색은 글자색을 따름. 크기는 className으로 정함 */
    className?: string;
}

/** 잔 종류와 재료 비율로 그린 칵테일 그림. 이름이 늘 옆에 있으므로 화면 읽기에서는 건너뜀 */
export default function GlassDrawing({ cocktail, className = "" }: GlassDrawingProps) {
    return (
        <svg viewBox="0 0 120 156" aria-hidden="true" className={`block shrink-0 ${className}`}>
            <GlassShapes cocktail={cocktail} strokeWidth={2.4} />
        </svg>
    );
}

export function GlassShapes({ cocktail, strokeWidth, garnishSide = 1 }: {
    cocktail: GlassDrawingProps["cocktail"];
    strokeWidth: number;
    garnishSide?: 1 | -1;
}) {
    const { layers, bowl, stem, garnish } = drawGlass(cocktail.glass, cocktail.ingredients, cocktail.garnish);

    return (
        <>
            {layers.map((layer, index) => (
                <path key={index} d={layer.path} fill={layer.color} />
            ))}
            <g fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round">
                <path d={bowl} />
                {stem && <path d={stem} />}
            </g>
            {garnish && (
                <g transform={`translate(${60 + garnishSide * garnish.x} ${garnish.y})`}>
                    <circle r="11" fill={garnish.color} stroke="currentColor" strokeWidth={strokeWidth * 0.85} />
                    <circle r="7" fill="none" stroke="#fff" strokeWidth="1.6" />
                </g>
            )}
        </>
    );
}
