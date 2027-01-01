"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { hasPhoto } from "@/app/(common)/components/CocktailPicture";
import LabeledGlass from "@/app/(common)/components/LabeledGlass";
import PhotoField, { type PhotoValue } from "@/app/(common)/components/PhotoField";
import TextField from "@/app/(common)/components/TextField";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { GLASS_LABELS, METHOD_LABELS, proofLabel } from "@/app/(common)/drinkLabels";
import { uploadImage } from "@/app/(common)/imageUpload";
import { postApi } from "@/app/(common)/memberApi";
import { clearApiCache } from "@/app/(common)/useApiBody";
import { useLiquors } from "@/app/(common)/useLiquors";
import { communityErrorMessage, recipeDetailPath, type Recipe } from "../../recipe";
import { findFormError, toIngredients, toRecipeBody, type RecipeFormValues } from "../../recipeForm";
import IngredientFields from "./IngredientFields";

interface RecipeFormProps {
    title: string;
    start: RecipeFormValues;
    /** 고치는 중이면 저장돼 있는 레시피 */
    saved?: Recipe;
    /** 바꿔 만드는 중이면 원래 레시피의 이름과 서버에 보낼 값 */
    baseName?: string;
    base?: { baseCocktailName: string } | { baseRecipeId: number };
}

export default function RecipeForm({ title, start, saved, baseName, base }: RecipeFormProps) {
    const router = useRouter();
    const liquors = useLiquors()?.data ?? [];
    const savedPhoto = saved && hasPhoto(saved.imagePath) ? saved.imagePath : null;
    const [values, setValues] = useState(start);
    const [photo, setPhoto] = useState<PhotoValue>({ file: null, preview: savedPhoto });
    // 사진만 올리지 못했을 때 다시 저장해도 새 레시피가 또 생기지 않게 번호를 기억함
    const [id, setId] = useState(saved?.id ?? null);
    const [isPublic, setIsPublic] = useState(saved?.isPublic ?? false);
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

    const change = (patch: Partial<RecipeFormValues>) => {
        setValues((now) => ({ ...now, ...patch }));
        setIsDirty(true);
        setError(null);
    };

    const body = toRecipeBody(values, new Map(liquors.map(({ ingredientName, proof }) => [ingredientName, proof])));

    /** 레시피를 저장한 뒤 사진을 올림. 실패하면 안내 문구를 돌려줌 */
    const save = async (shouldPublish: boolean): Promise<string | null> => {
        const result = await postApi<{ id: number }>("/recipe/save", {
            ...body,
            isPublic: shouldPublish,
            ...(id === null ? base : { id }),
        });
        if (!result.ok || !result.body) {
            return communityErrorMessage(result.code);
        }
        clearApiCache();
        const savedId = result.body.id;
        setId(savedId);
        setIsPublic(shouldPublish);
        if (photo.file) {
            const uploaded = await uploadImage(photo.file, `/recipe/image?id=${savedId}`);
            if (uploaded.error !== null) {
                return `레시피는 저장했지만 사진은 올리지 못했어요. ${uploaded.error}`;
            }
        } else if (savedPhoto && !photo.preview) {
            const removed = await postApi("/recipe/image/delete", { id: savedId });
            if (!removed.ok) {
                return "레시피는 저장했지만 사진을 빼지 못했어요. 잠시 뒤 다시 시도해 주세요.";
            }
        }
        clearApiCache();
        setIsDirty(false);
        router.push(recipeDetailPath(savedId));
        return null;
    };

    const submit = async (shouldPublish: boolean) => {
        const problem = findFormError(values, shouldPublish);
        if (problem) {
            setError(problem);
            return;
        }
        setIsSaving(true);
        setError(null);
        setError(await save(shouldPublish));
        setIsSaving(false);
    };

    return (
        <form
            noValidate
            className={`${uiTokenStyles.layout.gutter} pb-16 pt-5 md:pt-10`}
            onSubmit={(event: FormEvent) => {
                event.preventDefault();
                void submit(true);
            }}
        >
            <h1 className={uiTokenStyles.heading.page}>{title}</h1>
            <p className="mb-6 mt-1 text-muted">
                {baseName ? `‘${baseName}’ 레시피를 바꿔 만드는 중이에요.` : "재료를 넣으면 잔 그림과 예상 도수가 바로 바뀌어요."}
            </p>
            <div className="grid items-start gap-x-14 gap-y-8 md:grid-cols-[3fr_2fr]">
                <div className="rounded-md bg-okbit p-4 md:sticky md:top-6 md:order-2">
                    <LabeledGlass
                        cocktail={{
                            cocktailName: values.name || "새 레시피",
                            glass: values.glass,
                            garnish: values.garnish,
                            imagePath: "",
                            ingredients: toIngredients(values.ingredients),
                        }}
                        className="mx-auto w-full max-w-[420px]"
                    />
                    <p role="status" className="mt-2 text-center font-semibold">
                        예상 도수 {proofLabel(body.proof)}
                    </p>
                    <p className="text-center text-[15px] text-muted">재료의 대표 도수와 녹는 얼음으로 어림한 값이에요.</p>
                </div>
                {/* 저장하는 사이에 고친 내용은 보낸 것에 들어가지 않으므로 끝날 때까지 막음 */}
                <fieldset disabled={isSaving} className="min-w-0 space-y-8">
                    <TextField
                        label="이름"
                        name="recipeName"
                        autoComplete="off"
                        maxLength={50}
                        placeholder="예: 유자 안동 하이볼"
                        value={values.name}
                        onChange={(event) => change({ name: event.target.value })}
                    />
                    <IngredientFields
                        values={values.ingredients}
                        liquors={liquors}
                        onChange={(ingredients) => change({ ingredients })}
                    />
                    <div className="grid gap-5 sm:grid-cols-2">
                        <SelectField label="잔" name="glass" value={values.glass} options={GLASS_LABELS} onChange={(glass) => change({ glass })} />
                        <SelectField label="방법" name="method" value={values.method} options={METHOD_LABELS} onChange={(method) => change({ method })} />
                    </div>
                    <TextField
                        label="가니시 (없어도 돼요)"
                        name="garnish"
                        autoComplete="off"
                        maxLength={100}
                        placeholder="예: 유자 껍질"
                        value={values.garnish}
                        onChange={(event) => change({ garnish: event.target.value })}
                    />
                    <div>
                        <label htmlFor="description" className="mb-1.5 block font-semibold">
                            만드는 법
                        </label>
                        <textarea
                            id="description"
                            rows={6}
                            maxLength={2000}
                            placeholder={"한 줄에 한 단계씩 적어 주세요.\n잔에 얼음을 채워요.\n재료를 붓고 가볍게 저어요."}
                            value={values.description}
                            onChange={(event) => change({ description: event.target.value })}
                            className={`${uiTokenStyles.search.input} block py-3`}
                        />
                    </div>
                    <PhotoField
                        title="사진 (없으면 잔 그림이 보여요)"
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
                            <SaveButton isPrimary isSaving={isSaving} onClick={() => submit(true)}>
                                {isPublic ? "고친 내용 저장" : "공개하기"}
                            </SaveButton>
                            {!isPublic && (
                                <SaveButton isSaving={isSaving} onClick={() => submit(false)}>
                                    임시 저장
                                </SaveButton>
                            )}
                            {isSaving && <span role="status">저장하고 있어요</span>}
                        </div>
                        {!isPublic && (
                            <p className="mt-3 text-[15px] text-muted">
                                공개하면 닉네임과 함께 누구나 볼 수 있어요. 직접 만든 레시피와 직접 찍은 사진만 올려 주세요.
                            </p>
                        )}
                    </div>
                </fieldset>
            </div>
        </form>
    );
}

interface SaveButtonProps {
    isPrimary?: boolean;
    isSaving: boolean;
    onClick: () => void;
    children: ReactNode;
}

function SaveButton({ isPrimary = false, isSaving, onClick, children }: SaveButtonProps) {
    return (
        <button
            type="button"
            className={isPrimary ? uiTokenStyles.button.primary : uiTokenStyles.button.secondary}
            disabled={isSaving}
            onClick={onClick}
        >
            {children}
        </button>
    );
}

interface SelectFieldProps {
    label: string;
    name: string;
    value: string;
    options: Record<string, string>;
    onChange: (value: string) => void;
}

function SelectField({ label, name, value, options, onChange }: SelectFieldProps) {
    return (
        <div>
            <label htmlFor={name} className="mb-1.5 block font-semibold">
                {label}
            </label>
            <select
                id={name}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className={uiTokenStyles.search.input}
            >
                {Object.entries(options).map(([code, text]) => (
                    <option key={code} value={code}>
                        {text}
                    </option>
                ))}
            </select>
        </div>
    );
}
