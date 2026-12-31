import { drawGlass } from "@/app/(common)/glassDrawing";
import { amountLabel } from "@/app/(common)/drinkLabels";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { GlassShapes } from "./GlassDrawing";

const LABEL_GAP = 11;
const LABEL_BOTTOM = 146;

/** 층마다 재료와 용량을 적은 큰 잔 그림 */
export default function LabeledGlass({ cocktail, className = "" }: { cocktail: Cocktail; className?: string }) {
    const layers = [...drawGlass(cocktail.glass, cocktail.ingredients).layers].reverse();

    // 얇은 층의 글자가 겹치지 않게 아래로 밀고, 바닥을 넘으면 전체를 올림
    const labelYs: number[] = [];
    layers.forEach((layer, index) => {
        labelYs.push(index === 0 ? layer.middle : Math.max(layer.middle, labelYs[index - 1] + LABEL_GAP));
    });
    const overflow = Math.max(0, (labelYs.at(-1) ?? 0) - LABEL_BOTTOM);

    return (
        <svg
            viewBox="8 0 228 156"
            role="img"
            aria-label={`${cocktail.cocktailName} 재료 비율 그림`}
            className={`block text-navy ${className}`}
        >
            <GlassShapes cocktail={cocktail} strokeWidth={1.8} garnishSide={-1} />
            {layers.map((layer, index) => {
                const y = labelYs[index] - overflow;
                const { ingredientName, volume, unit } = layer.ingredient;
                return (
                    <g key={index}>
                        <path
                            d={`M${layer.right - 3} ${layer.middle}L122 ${y}H132`}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="0.7"
                        />
                        <text x="136" y={y + 2.6} className="fill-ink text-[8.4px] md:text-[7px]">
                            {ingredientName} {amountLabel(volume, unit)}
                        </text>
                    </g>
                );
            })}
        </svg>
    );
}
