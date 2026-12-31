import type { ReactNode } from "react";
import type { FetchResult } from "../fetchUtils";
import { uiTokenStyles } from "./uiTokens";

export type DataViewState = "ready" | "loading" | "empty" | "error";

interface DataStateNoticeProps {
    state: DataViewState;
    pageLabel: string;
    message?: string;
}

export function resolveListState(result: FetchResult<unknown[]> | null): DataViewState {
    if (!result) {
        return "loading";
    }
    if (!result.ok) {
        return "error";
    }
    return result.data.length > 0 ? "ready" : "empty";
}

interface NoticePanelProps {
    title: string;
    description?: string;
    /** 문제가 생긴 상황이면 점선 잔을 그림 */
    broken?: boolean;
    children?: ReactNode;
}

/** 빈 화면, 오류, 없는 주소에 쓰는 안내 상자 */
export function NoticePanel({ title, description, broken = false, children }: NoticePanelProps) {
    return (
        <div className="flex items-center gap-4 rounded-md bg-okbit px-4 py-6 sm:gap-6 sm:px-8">
            <svg viewBox="0 0 120 156" aria-hidden="true" className="h-24 w-[72px] shrink-0 text-ink">
                <path
                    d="M12 30L58 88H62L108 30ZM60 88V146M38 148H82"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    strokeDasharray={broken ? "7 7" : undefined}
                />
            </svg>
            <div className="flex min-w-0 flex-col items-start gap-2">
                <div role="status" aria-live="polite">
                    <p className="font-display text-[19px] font-semibold leading-snug">{title}</p>
                    {description && <p className="mt-1 text-[15px]">{description}</p>}
                </div>
                {children}
            </div>
        </div>
    );
}

export function DataStateNotice({ state, pageLabel, message }: DataStateNoticeProps) {
    if (state === "ready") {
        return null;
    }

    if (state === "loading") {
        return (
            <p className="py-10 text-muted" role="status" aria-live="polite">
                {message ?? `${pageLabel} 불러오는 중입니다.`}
            </p>
        );
    }

    if (state === "error") {
        return (
            <NoticePanel
                broken
                title={message ?? `${pageLabel} 정보를 불러오지 못했어요`}
                description="인터넷 연결을 확인하고 다시 시도해 주세요."
            >
                <button type="button" className={uiTokenStyles.button.primary} onClick={() => window.location.reload()}>
                    다시 시도
                </button>
            </NoticePanel>
        );
    }

    return (
        <NoticePanel
            title={message ?? `${pageLabel} 정보를 준비하고 있어요`}
            description={message ? undefined : "등록되면 여기에 보여요."}
        />
    );
}
