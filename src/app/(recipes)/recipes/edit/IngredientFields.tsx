"use client";

import { useState } from "react";
import type { Ingredient } from "@/app/(ingredients)/ingredients/page";
import { IngredientDot } from "@/app/(common)/components/IngredientChip";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { amountLabel } from "@/app/(common)/drinkLabels";
import type { Liquor } from "@/app/(common)/liquorSwap";
import { useApiBody } from "@/app/(common)/useApiBody";
import { UNITS, UNITS_WITHOUT_VOLUME, type IngredientValues } from "../../recipeForm";

const CANDIDATE_COUNT = 8;
const MAX_INGREDIENTS = 20;
const NAME_MAX_LENGTH = 50;

const fieldStyle = "min-h-[48px] rounded-md border-[1.5px] border-ink bg-white px-3 text-base text-ink";

/** 화면에 보이는 단위 이름 (ts는 작은술) */
const unitLabel = (unit: string) => (UNITS_WITHOUT_VOLUME.includes(unit) ? unit : amountLabel(1, unit).replace(/^1\s*/, ""));

const isSame = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

interface IngredientFieldsProps {
    values: IngredientValues[];
    liquors: Liquor[];
    onChange: (values: IngredientValues[]) => void;
}

/** 재료를 찾아 넣고 용량을 적는 칸 */
export default function IngredientFields({ values, liquors, onChange }: IngredientFieldsProps) {
    const registered = useApiBody<Ingredient[]>("/ingredient/getAll");
    const known = registered?.data ?? [];
    const [search, setSearch] = useState("");
    const word = search.trim();
    const hasIngredient = (name: string) => values.some((item) => isSame(item.name, name));

    // 이름이 짧은 것부터 보여 줘야 "진"처럼 짧은 이름이 묻히지 않음
    const candidates = word
        ? known
              .filter(({ ingredientName }) => ingredientName.toLowerCase().includes(word.toLowerCase()) && !hasIngredient(ingredientName))
              .sort((a, b) => a.ingredientName.length - b.ingredientName.length)
              .slice(0, CANDIDATE_COUNT)
        : [];
    const isKnown = known.some(({ ingredientName }) => isSame(ingredientName, word));

    const add = (item: IngredientValues) => {
        onChange([...values, item]);
        setSearch("");
    };
    const change = (index: number, patch: Partial<IngredientValues>) =>
        onChange(values.map((item, at) => (at === index ? { ...item, ...patch } : item)));

    return (
        <section aria-label="재료">
            <h2 className={`${uiTokenStyles.heading.section} mb-3`}>재료</h2>
            <ul>
                {values.map((item, index) => {
                    const needsProof = registered?.ok && !known.some(({ ingredientName }) => isSame(ingredientName, item.name));
                    const swaps = liquors.filter(
                        ({ ingredientName, substitutes }) =>
                            !hasIngredient(ingredientName) && substitutes.some(({ ingredientName: name }) => name === item.name),
                    );
                    return (
                        <li key={item.name} className="border-b border-line py-3">
                            <div className="flex items-center gap-3">
                                <IngredientDot name={item.name} className="h-[26px] w-[26px] border-[1.5px] border-ink" />
                                <span className="min-w-0 flex-1 break-words font-semibold">{item.name}</span>
                                <button
                                    type="button"
                                    aria-label={`${item.name} 빼기`}
                                    className={`${uiTokenStyles.button.text} text-[15px]`}
                                    onClick={() => onChange(values.filter((_, at) => at !== index))}
                                >
                                    빼기
                                </button>
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-2.5">
                                {!UNITS_WITHOUT_VOLUME.includes(item.unit) && (
                                    <input
                                        aria-label={`${item.name} 용량`}
                                        type="number"
                                        inputMode="decimal"
                                        min="0"
                                        max="2000"
                                        step="any"
                                        value={item.volume}
                                        onChange={(event) => change(index, { volume: event.target.value })}
                                        className={`${fieldStyle} w-24`}
                                    />
                                )}
                                <select
                                    aria-label={`${item.name} 단위`}
                                    value={item.unit}
                                    onChange={(event) => change(index, { unit: event.target.value })}
                                    className={fieldStyle}
                                >
                                    {/* 공식 레시피에서 온 단위가 목록에 없어도 그대로 보여 줌 */}
                                    {[...new Set([...UNITS, item.unit])].map((unit) => (
                                        <option key={unit} value={unit}>
                                            {unitLabel(unit)}
                                        </option>
                                    ))}
                                </select>
                                {needsProof && (
                                    <label className="flex items-center gap-2 text-[15px]">
                                        술이면 도수
                                        <input
                                            aria-label={`${item.name} 도수`}
                                            type="number"
                                            inputMode="decimal"
                                            min="0"
                                            max="99"
                                            step="any"
                                            value={item.proof}
                                            onChange={(event) => change(index, { proof: event.target.value })}
                                            className={`${fieldStyle} w-20`}
                                        />
                                    </label>
                                )}
                                {swaps.length > 0 && (
                                    <select
                                        aria-label={`${item.name} 대신 우리 술 쓰기`}
                                        value=""
                                        onChange={(event) => change(index, { name: event.target.value, proof: "" })}
                                        className={`${fieldStyle} max-w-full border-seokganju text-seokganju`}
                                    >
                                        <option value="">우리 술로 바꾸기</option>
                                        {swaps.map(({ ingredientName }) => (
                                            <option key={ingredientName} value={ingredientName}>
                                                {ingredientName}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ul>
            {values.length >= MAX_INGREDIENTS ? (
                <p className="mt-4 text-muted">재료는 {MAX_INGREDIENTS}개까지 넣을 수 있어요.</p>
            ) : (
                <div className="mt-4">
                    <label htmlFor="ingredientSearch" className="mb-1.5 block font-semibold">
                        재료 찾기
                    </label>
                    <input
                        id="ingredientSearch"
                        type="search"
                        autoComplete="off"
                        maxLength={NAME_MAX_LENGTH}
                        placeholder="예: 안동소주, 유자청"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        // 재료를 찾다가 누른 Enter로 레시피가 저장되지 않게 함
                        onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
                        className={uiTokenStyles.search.input}
                    />
                    {word && (
                        <div className="mt-2.5 flex flex-wrap gap-2">
                            {candidates.map(({ ingredientName, category }) => (
                                <button
                                    key={ingredientName}
                                    type="button"
                                    aria-label={`${ingredientName} 넣기`}
                                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-[1.5px] border-line-strong bg-white px-3.5 text-[15px] hover:border-ink"
                                    onClick={() =>
                                        add({
                                            name: ingredientName,
                                            volume: category === "Fruit" ? "1" : "30",
                                            unit: category === "Fruit" ? "조각" : "mL",
                                            proof: "",
                                        })
                                    }
                                >
                                    <IngredientDot name={ingredientName} className="h-3 w-3 border-ink/40" />
                                    {ingredientName}
                                </button>
                            ))}
                            {!isKnown && !hasIngredient(word) && (
                                <button
                                    type="button"
                                    className="min-h-[44px] rounded-full border-[1.5px] border-dashed border-ink bg-white px-3.5 text-[15px]"
                                    onClick={() => add({ name: word, volume: "", unit: "mL", proof: "" })}
                                >
                                    {word} 직접 넣기
                                </button>
                            )}
                            {hasIngredient(word) && <p className="text-[15px] text-muted">이미 넣은 재료예요.</p>}
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}
