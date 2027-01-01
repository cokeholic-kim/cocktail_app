"use client";

import { type FormEvent, useCallback, useEffect, useState } from "react";
import ConfirmButton from "@/app/(common)/components/ConfirmButton";
import TextField from "@/app/(common)/components/TextField";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { fetchApiBody } from "@/app/(common)/fetchUtils";
import { postApi } from "@/app/(common)/memberApi";
import { clearApiCache } from "@/app/(common)/useApiBody";
import type { Drink, DrinkPage } from "@/app/(drinks)/drink";
import { fullMonthLabel, listMonths, type MonthlyPick } from "@/app/(monthly)/monthly";

/** 미리 정할 수 있는 달의 수 */
const MONTH_COUNT = 12;
const MAX_DRINK_PAGES = 20;
const REASON_MAX_LENGTH = 300;
const QUESTION_MAX_LENGTH = 100;
const LOAD_FAILED = "이달의 우리 술을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.";

async function fetchKoreanDrinks(): Promise<Drink[] | null> {
    const drinks: Drink[] = [];
    for (let page = 1; page <= MAX_DRINK_PAGES; page++) {
        const result = await fetchApiBody<DrinkPage>(`/drink/getAll?kind=KOREAN&page=${page}`);
        if (!result.ok) {
            return null;
        }
        drinks.push(...result.data.drinks);
        if (!result.data.hasMore) {
            break;
        }
    }
    return drinks.sort((a, b) => a.name.localeCompare(b.name, "ko"));
}

interface PickFormProps {
    month: string;
    pick: MonthlyPick | undefined;
    drinks: Drink[];
    onSave: (values: { drinkId: number; reason: string; question: string }) => Promise<void>;
}

function PickForm({ month, pick, drinks, onSave }: PickFormProps) {
    const [drinkId, setDrinkId] = useState(pick?.drink.id ?? 0);
    const [reason, setReason] = useState(pick?.reason ?? "");
    const [question, setQuestion] = useState(pick?.question ?? "");
    const [isSaving, setIsSaving] = useState(false);
    const isReady = drinkId > 0 && reason.trim() !== "" && question.trim() !== "";

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        setIsSaving(true);
        await onSave({ drinkId, reason, question });
        setIsSaving(false);
    };

    return (
        <form className="space-y-5" onSubmit={submit}>
            <div>
                <label htmlFor="monthlyDrink" className="mb-1.5 block font-semibold">
                    우리 술
                </label>
                <select
                    id="monthlyDrink"
                    value={drinkId}
                    onChange={(event) => setDrinkId(Number(event.target.value))}
                    className={uiTokenStyles.search.input}
                >
                    <option value={0} disabled>
                        고르기
                    </option>
                    {drinks.map(({ id, name }) => (
                        <option key={id} value={id}>
                            {name}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <label htmlFor="monthlyReason" className="mb-1.5 block font-semibold">
                    고른 까닭
                </label>
                <textarea
                    id="monthlyReason"
                    rows={4}
                    maxLength={REASON_MAX_LENGTH}
                    placeholder="이 달에 어울리는 까닭을 두세 문장으로 적어 주세요."
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    className={`${uiTokenStyles.search.input} py-3`}
                />
            </div>
            <TextField
                label="이달의 질문"
                name="monthlyQuestion"
                autoComplete="off"
                maxLength={QUESTION_MAX_LENGTH}
                placeholder="예: 어떤 향이 가장 먼저 느껴졌나요?"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
            />
            <button type="submit" disabled={!isReady || isSaving} className={uiTokenStyles.button.primary}>
                {fullMonthLabel(month)} 술로 정하기
            </button>
        </form>
    );
}

/** 달마다 함께 마실 우리 술을 미리 정함 */
export default function MonthlySection() {
    const [months] = useState(() => listMonths(new Date(), MONTH_COUNT));
    const [month, setMonth] = useState(months[0]);
    const [picks, setPicks] = useState<MonthlyPick[] | null>(null);
    const [drinks, setDrinks] = useState<Drink[]>([]);
    const [message, setMessage] = useState<string | null>(null);

    const load = useCallback(async () => {
        const result = await fetchApiBody<MonthlyPick[]>("/admin/monthly");
        if (result.ok) {
            setPicks(result.data);
        } else {
            setMessage(LOAD_FAILED);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
        void fetchKoreanDrinks().then((found) => (found ? setDrinks(found) : setMessage(LOAD_FAILED)));
    }, [load]);

    const finish = async (isOk: boolean, done: string) => {
        setMessage(isOk ? done : "바꾸지 못했어요. 잠시 뒤 다시 시도해 주세요.");
        if (isOk) {
            clearApiCache();
            await load();
        }
    };

    const findPick = (target: string) => picks?.find((pick) => pick.month === target);
    const selected = findPick(month);

    return (
        <section aria-label="이달의 우리 술" className="max-w-2xl">
            <h2 className={uiTokenStyles.heading.section}>이달의 우리 술</h2>
            <p className="mt-1 text-muted">정하지 않은 달에는 가장 최근에 정한 술이 이어서 보여요.</p>
            <p role="status" className="mt-3 min-h-[1.5em]">
                {message}
            </p>
            {picks && (
                <>
                    {!findPick(months[1]) && (
                        <p className="mb-4 font-semibold text-danger">다음 달 술을 아직 정하지 않았어요.</p>
                    )}
                    <label htmlFor="monthlyMonth" className="mb-1.5 block font-semibold">
                        달
                    </label>
                    <select
                        id="monthlyMonth"
                        value={month}
                        onChange={(event) => {
                            setMonth(event.target.value);
                            setMessage(null);
                        }}
                        className={`${uiTokenStyles.search.input} mb-5`}
                    >
                        {months.map((value) => (
                            <option key={value} value={value}>
                                {fullMonthLabel(value)}, {findPick(value)?.drink.name ?? "아직 정하지 않음"}
                            </option>
                        ))}
                    </select>
                    <PickForm
                        key={`${month}-${selected?.drink.id ?? 0}`}
                        month={month}
                        pick={selected}
                        drinks={drinks}
                        onSave={async (values) => {
                            const result = await postApi("/admin/monthly/save", { month, ...values });
                            await finish(result.ok, `${fullMonthLabel(month)}의 술을 정했어요.`);
                        }}
                    />
                    {selected && (
                        <div className="mt-2">
                            <ConfirmButton
                                key={month}
                                label="이 달의 술 비우기"
                                question="고른 까닭과 질문이 지워져요. 회원이 남긴 노트와 댓글은 그대로 남아요."
                                confirmLabel="비우기"
                                onConfirm={async () => {
                                    const result = await postApi("/admin/monthly/delete", { month });
                                    await finish(result.ok, `${fullMonthLabel(month)}의 술을 비웠어요.`);
                                    return result.ok;
                                }}
                            />
                        </div>
                    )}
                </>
            )}
        </section>
    );
}
