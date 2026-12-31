"use client";

import { useRef, useState } from "react";
import { uploadImage } from "../imageUpload";
import { uiTokenStyles } from "./uiTokens";

interface PhotoButtonProps {
    label: string;
    onUploaded: (imagePath: string) => void;
    /** 사진을 받는 API. 정하지 않으면 에디터용 */
    uploadPath?: string;
}

/** 사진을 골라 올리는 단추. 올리는 중과 실패를 단추 아래에 알림 */
export default function PhotoButton({ label, onUploaded, uploadPath }: PhotoButtonProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const upload = async (file: File | undefined) => {
        if (!file) {
            return;
        }
        setError(null);
        setIsUploading(true);
        const result = await uploadImage(file, uploadPath);
        setIsUploading(false);
        if (result.error === null) {
            onUploaded(result.imagePath);
        } else {
            setError(result.error);
        }
    };

    return (
        <div>
            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                tabIndex={-1}
                aria-label={`${label} 파일`}
                onChange={(event) => {
                    void upload(event.target.files?.[0]);
                    // 같은 파일을 다시 골라도 동작하게 비움
                    event.target.value = "";
                }}
            />
            <button
                type="button"
                className={uiTokenStyles.button.secondary}
                disabled={isUploading}
                onClick={() => inputRef.current?.click()}
            >
                {isUploading ? "사진 올리는 중" : label}
            </button>
            {error && (
                <p role="alert" className="mt-1.5 text-[15px] text-danger">
                    {error}
                </p>
            )}
        </div>
    );
}
