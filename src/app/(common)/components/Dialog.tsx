"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** 등록 창. 열리면 초점을 안으로 옮기고 Esc나 닫기 단추로 닫음 */
export default function Dialog({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = ref.current;
        dialog?.showModal();
        return () => dialog?.close();
    }, []);

    return (
        <dialog
            ref={ref}
            aria-label={label}
            onCancel={(event) => {
                // 파일 고르기 취소도 cancel 이벤트를 보내므로 창 자체의 이벤트만 처리함
                if (event.target === event.currentTarget) {
                    event.preventDefault();
                    onClose();
                }
            }}
            className="w-[92%] max-w-4xl overflow-hidden rounded-md bg-slate-200 p-0 text-ink backdrop:bg-black/70"
        >
            <div className="flex justify-end px-3 pt-2">
                <button type="button" className="min-h-[44px] px-3 underline underline-offset-4" onClick={onClose}>
                    닫기
                </button>
            </div>
            <div className="max-h-[75vh] overflow-y-auto px-6 pb-8 sm:px-10">{children}</div>
        </dialog>
    );
}
