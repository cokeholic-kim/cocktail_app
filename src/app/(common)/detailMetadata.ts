import type { Metadata } from "next";

/**
 * 상세 화면은 파일 하나를 여러 글이 함께 써서 글마다 다른 설명, 대표 주소, 미리보기를 서버가 넣음.
 * 위쪽 layout의 값이 함께 들어가면 두 벌이 되므로 비워 둠
 */
export const detailMetadata: Metadata = { description: null, alternates: null, openGraph: null, twitter: null };
