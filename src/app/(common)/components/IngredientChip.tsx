import { ingredientColor } from "@/app/(common)/ingredientColor";

interface IngredientChipProps {
    name: string;
    selected: boolean;
    onToggle: () => void;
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

export default function IngredientChip({ name, selected, onToggle }: IngredientChipProps) {
    const colors = selected
        ? "border-noerok bg-noerok text-white"
        : "border-line-strong bg-white text-ink hover:border-ink";

    return (
        <button
            type="button"
            aria-pressed={selected}
            onClick={onToggle}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border-[1.5px] px-3.5 text-[15px] ${colors}`}
        >
            <IngredientDot name={name} className={`h-3 w-3 ${selected ? "border-white/70" : "border-ink/40"}`} />
            {name}
        </button>
    );
}
