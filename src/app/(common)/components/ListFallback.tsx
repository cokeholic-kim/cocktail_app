import { uiTokenStyles } from "./uiTokens";

/** 목록을 그리기 전에 보이는 제목. 스크립트를 실행하지 않는 검색 엔진도 무슨 화면인지 알 수 있음 */
export default function ListFallback({ title, description }: { title: string; description?: string }) {
    return (
        <div className={`${uiTokenStyles.layout.gutter} pb-16 pt-5 md:pt-10`}>
            <h1 className={uiTokenStyles.heading.page}>{title}</h1>
            {description && <p className="mt-1 text-muted">{description}</p>}
        </div>
    );
}
