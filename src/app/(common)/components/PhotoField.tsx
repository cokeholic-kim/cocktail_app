"use client";

import { useRef, useState } from "react";
import { uiTokenStyles } from "./uiTokens";

export interface PhotoValue {
    /** 새로 고른 사진. 글을 저장한 뒤에 올림 */
    file: File | null;
    /** 화면에 보여 줄 주소. 사진이 없으면 null */
    preview: string | null;
}

/** 보안 설정(CSP)이 blob: 주소를 막으므로 data: 주소로 미리 봄 */
const readPreview = (file: File) =>
    new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });

interface PhotoFieldProps {
    title: string;
    value: PhotoValue;
    onChange: (value: PhotoValue) => void;
}

/** 글과 함께 올릴 사진 한 장을 고르는 칸 */
export default function PhotoField({ title, value, onChange }: PhotoFieldProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isFailed, setIsFailed] = useState(false);

    const choose = async (file: File | undefined) => {
        if (!file) {
            return;
        }
        try {
            onChange({ file, preview: await readPreview(file) });
            setIsFailed(false);
        } catch {
            setIsFailed(true);
        }
    };

    return (
        <section aria-label="사진">
            <h2 className="mb-1.5 font-semibold">{title}</h2>
            {value.preview && (
                // eslint-disable-next-line @next/next/no-img-element -- 아직 올리지 않은 사진이라 크기를 알 수 없음
                <img src={value.preview} alt="고른 사진" className="mb-3 max-h-64 rounded-md" />
            )}
            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                tabIndex={-1}
                aria-label="사진 고르기 파일"
                onChange={(event) => {
                    void choose(event.target.files?.[0]);
                    // 같은 파일을 다시 골라도 동작하게 비움
                    event.target.value = "";
                }}
            />
            <div className="flex flex-wrap items-center gap-4">
                <button type="button" className={uiTokenStyles.button.secondary} onClick={() => inputRef.current?.click()}>
                    {value.preview ? "다른 사진 고르기" : "사진 고르기"}
                </button>
                {value.preview && (
                    <button
                        type="button"
                        className={uiTokenStyles.button.text}
                        onClick={() => onChange({ file: null, preview: null })}
                    >
                        사진 빼기
                    </button>
                )}
            </div>
            {isFailed && (
                <p role="alert" className="mt-1.5 text-[15px] text-danger">
                    사진을 열지 못했어요. 다른 사진을 골라 주세요.
                </p>
            )}
        </section>
    );
}
