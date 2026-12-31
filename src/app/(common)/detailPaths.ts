import { encodeRouteSegment } from "./securityValidation";

// 정적 빌드는 나중에 등록될 이름의 페이지를 미리 만들 수 없어서 이름을 쿼리로 넘김
export const cocktailDetailPath = (name: string) => `/cocktails/detail?name=${encodeRouteSegment(name)}`;

export const ingredientDetailPath = (name: string) => `/ingredients/detail?name=${encodeRouteSegment(name)}`;

export const storyDetailPath = (id: number) => `/stories/detail?id=${id}`;

export const storyEditPath = (id?: number) => (id === undefined ? "/stories/edit" : `/stories/edit?id=${id}`);
