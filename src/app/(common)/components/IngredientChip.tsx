import { ingredientColor } from "@/app/(common)/ingredientColor";

interface IngredientChipProps {
    name: string;
    selected: boolean;
    onToggle: () => void;
    /** 쪽빛 바탕 위에 놓을 때 */
    onNavy?: boolean;
}

export function IngredientDot({ name, className }: { name: string; className: string }) {
    return (
        <span
            aria-hidden="true"
            className={`shrink-0 rounded-full border ${className}`}
            style={{ backgroundColor: ingredientColor(name) }}
        />
    );
}

export default function IngredientChip({ name, selected, onToggle, onNavy = false }: IngredientChipProps) {
    const colors = onNavy
        ? selected
            ? "border-white bg-white text-navy"
            : "border-navy-soft bg-navy text-white hover:border-white"
        : selected
          ? "border-navy bg-navy text-white"
          : "border-line-strong bg-white text-navy hover:border-navy";

    return (
        <button
            type="button"
            aria-pressed={selected}
            onClick={onToggle}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border-[1.5px] px-3.5 text-[15px] ${colors}`}
        >
            <IngredientDot name={name} className="h-3 w-3 border-navy/40" />
            {name}
        </button>
    );
}
