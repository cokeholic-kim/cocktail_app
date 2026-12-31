interface FilterGroupProps {
    label: string;
    options: { value: string; label: string }[];
    selected: string;
    onSelect: (value: string) => void;
}

/** 하나만 고르는 필터 단추 묶음. 좁은 화면에서는 옆으로 밀어서 봄 */
export default function FilterGroup({ label, options, selected, onSelect }: FilterGroupProps) {
    return (
        <div role="group" aria-label={label} className="flex min-w-0 items-center gap-2">
            <span className="mr-1 shrink-0 text-[15px] text-muted">{label}</span>
            <div className="scrollbar-none -my-1 flex gap-2 overflow-x-auto p-1 md:flex-wrap">
                {options.map((option) => {
                    const isSelected = option.value === selected;
                    return (
                        <button
                            key={option.value}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => onSelect(option.value)}
                            className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-full border-[1.5px] px-4 text-[15px] ${isSelected ? "border-noerok bg-noerok text-white" : "border-line-strong bg-white text-ink hover:border-ink"}`}
                        >
                            {option.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
