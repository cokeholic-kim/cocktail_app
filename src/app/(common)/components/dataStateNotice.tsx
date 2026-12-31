import type { FetchResult } from "../fetchUtils";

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

function getStatusClassName(state: DataViewState) {
    if (state === "ready") {
        return "border-transparent bg-transparent p-0";
    }
    if (state === "loading") {
        return "border-blue-200 bg-blue-50 text-blue-900";
    }
    if (state === "error") {
        return "border-red-200 bg-red-50 text-red-900";
    }
    return "border-yellow-200 bg-yellow-50 text-yellow-900";
}

function getStatusText(state: DataViewState, pageLabel: string, message?: string) {
    if (state === "ready") {
        return `${pageLabel}: Ready`;
    }
    if (state === "loading") {
        return `${pageLabel}: ${message ?? "불러오는 중입니다."}`;
    }
    if (state === "error") {
        return `${pageLabel}: ${message ?? "불러오지 못했습니다. 잠시 후 다시 시도해 주세요."}`;
    }
    return `${pageLabel}: ${message ?? "등록된 내용이 없습니다."}`;
}

export function DataStateNotice({ state, pageLabel, message }: DataStateNoticeProps) {
    const statusText = getStatusText(state, pageLabel, message);

    if (state === "ready") {
        return null;
    }

    return (
        <div className={`mx-4 mt-4 rounded border p-3 text-sm ${getStatusClassName(state)}`}>
            <p className="font-semibold" role="status" aria-live="polite">
                {statusText}
            </p>
        </div>
    );
}
