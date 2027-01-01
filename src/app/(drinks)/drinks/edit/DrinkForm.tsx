"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import PhotoField, { type PhotoValue } from "@/app/(common)/components/PhotoField";
import TextField from "@/app/(common)/components/TextField";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { uploadImage } from "@/app/(common)/imageUpload";
import { postApi } from "@/app/(common)/memberApi";
import { clearApiCache, useApiBody } from "@/app/(common)/useApiBody";
import { useDebounced } from "@/app/(common)/useDebounced";
import { communityErrorMessage } from "@/app/(recipes)/recipe";
import { DRINK_KINDS, drinkDetailPath, drinkFacts, type Drink, type DrinkPage } from "../../drink";
import { findDrinkError, toDrinkBody } from "../../drinkForm";

const SIMILAR_COUNT = 3;

/** 같은 술을 두 번 올리지 않도록, 적은 이름이 들어간 술을 먼저 보여 줌 */
function SimilarDrinks({ name }: { name: string }) {
    const keyword = useDebounced(name.trim());
    const drinks = useApiBody<DrinkPage>(`/drink/getAll?page=1&q=${encodeURIComponent(keyword)}`)?.data?.drinks ?? [];

    if (keyword.length < 2 || drinks.length === 0) {
        return null;
    }
    return (
        <div role="status" className="rounded-md bg-okbit p-4">
            <p className="font-semibold">혹시 이 술인가요? 이미 있으면 바로 노트를 남길 수 있어요.</p>
            <ul>
                {drinks.slice(0, SIMILAR_COUNT).map((drink) => (
                    <li key={drink.id}>
                        <Link href={drinkDetailPath(drink.id)} className={uiTokenStyles.button.text}>
                            {drink.name}
                        </Link>{" "}
                        <span className="text-[15px] text-muted">{drinkFacts(drink)}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default function DrinkForm({ saved, startName = "" }: { saved?: Drink; startName?: string }) {
    const router = useRouter();
    const [values, setValues] = useState({
        name: saved?.name ?? startName,
        kind: saved?.kind ?? "",
        origin: saved?.origin ?? "",
        proof: saved?.proof == null ? "" : String(saved.proof),
        description: saved?.description ?? "",
    });
    const savedPhoto = saved?.imagePath ?? null;
    const [photo, setPhoto] = useState<PhotoValue>({ file: null, preview: savedPhoto });
    // 사진만 올리지 못했을 때 다시 저장해도 같은 술이 또 생기지 않게 번호를 기억함
    const [id, setId] = useState(saved?.id ?? null);
    const [isDirty, setIsDirty] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // 저장하지 않고 창을 닫으려 하면 브라우저가 한 번 더 물어봄
    useEffect(() => {
        if (!isDirty) {
            return;
        }
        const warn = (event: BeforeUnloadEvent) => event.preventDefault();
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [isDirty]);

    const change = (patch: Partial<typeof values>) => {
        setValues((now) => ({ ...now, ...patch }));
        setIsDirty(true);
        setError(null);
    };

    /** 술을 저장한 뒤 사진을 올림. 실패하면 안내 문구를 돌려줌 */
    const save = async (): Promise<string | null> => {
        const result = await postApi<{ id: number }>("/drink/save", { ...toDrinkBody(values), ...(id === null ? {} : { id }) });
        if (!result.ok || !result.body) {
            return communityErrorMessage(result.code);
        }
        clearApiCache();
        const savedId = result.body.id;
        setId(savedId);
        if (photo.file) {
            const uploaded = await uploadImage(photo.file, `/drink/image?id=${savedId}`);
            if (uploaded.error !== null) {
                return `술은 저장했지만 사진은 올리지 못했어요. ${uploaded.error}`;
            }
        } else if (savedPhoto && !photo.preview) {
            const removed = await postApi("/drink/image/delete", { id: savedId });
            if (!removed.ok) {
                return "술은 저장했지만 사진을 빼지 못했어요. 잠시 뒤 다시 시도해 주세요.";
            }
        }
        clearApiCache();
        setIsDirty(false);
        router.push(drinkDetailPath(savedId));
        return null;
    };

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        const problem = findDrinkError(values);
        if (problem) {
            setError(problem);
            return;
        }
        setIsSaving(true);
        setError(null);
        setError(await save());
        setIsSaving(false);
    };

    return (
        <form noValidate className={`${uiTokenStyles.layout.gutter} pb-16 pt-5 md:pt-10`} onSubmit={submit}>
            <h1 className={uiTokenStyles.heading.page}>{saved ? "술 정보 고치기" : "술 올리기"}</h1>
            <p className="mb-6 mt-1 text-muted">이름과 종류만 있어도 올릴 수 있어요. 올린 뒤에 바로 노트를 남겨 보세요.</p>
            {/* 저장하는 사이에 고친 내용은 보낸 것에 들어가지 않으므로 끝날 때까지 막음 */}
            <fieldset disabled={isSaving} className="min-w-0 max-w-2xl space-y-7">
                <TextField
                    label="이름"
                    name="drinkName"
                    autoComplete="off"
                    maxLength={60}
                    placeholder="예: 조니워커 블랙 라벨 12년"
                    value={values.name}
                    onChange={(event) => change({ name: event.target.value })}
                />
                {id === null && <SimilarDrinks name={values.name} />}
                <div className="grid gap-5 sm:grid-cols-3">
                    <div>
                        <label htmlFor="kind" className="mb-1.5 block font-semibold">
                            종류
                        </label>
                        <select
                            id="kind"
                            value={values.kind}
                            onChange={(event) => change({ kind: event.target.value })}
                            className={uiTokenStyles.search.input}
                        >
                            <option value="" disabled>
                                고르기
                            </option>
                            {Object.entries(DRINK_KINDS).map(([code, text]) => (
                                <option key={code} value={code}>
                                    {text}
                                </option>
                            ))}
                        </select>
                    </div>
                    <TextField
                        label="나라나 지역"
                        name="origin"
                        autoComplete="off"
                        maxLength={50}
                        placeholder="예: 스코틀랜드"
                        value={values.origin}
                        onChange={(event) => change({ origin: event.target.value })}
                    />
                    <TextField
                        label="도수"
                        name="proof"
                        inputMode="decimal"
                        autoComplete="off"
                        maxLength={5}
                        placeholder="예: 40"
                        value={values.proof}
                        onChange={(event) => change({ proof: event.target.value })}
                    />
                </div>
                <div>
                    <label htmlFor="description" className="mb-1.5 block font-semibold">
                        소개 (없어도 돼요)
                    </label>
                    <textarea
                        id="description"
                        rows={4}
                        maxLength={500}
                        placeholder="어떤 술인지 짧게 알려 주세요. 마셔 본 느낌은 노트에 적어 주세요."
                        value={values.description}
                        onChange={(event) => change({ description: event.target.value })}
                        className={`${uiTokenStyles.search.input} block py-3`}
                    />
                </div>
                <PhotoField
                    title="사진 (없으면 병 그림이 보여요)"
                    value={photo}
                    onChange={(next) => {
                        setPhoto(next);
                        setIsDirty(true);
                    }}
                />
                <div>
                    {error && (
                        <p role="alert" className="mb-3 text-danger">
                            {error}
                        </p>
                    )}
                    <div className="flex flex-wrap items-center gap-3">
                        <button type="submit" className={uiTokenStyles.button.primary}>
                            {id === null ? "술 올리기" : "고친 내용 저장"}
                        </button>
                        {isSaving && <span role="status">저장하고 있어요</span>}
                    </div>
                    <p className="mt-3 text-[15px] text-muted">
                        닉네임과 함께 누구나 볼 수 있어요. 직접 찍은 사진만 올려 주세요. 다른 회원이 노트를 남긴 뒤에는 지울 수 없어요.
                    </p>
                </div>
            </fieldset>
        </form>
    );
}
