import { encodeRouteSegment } from "./securityValidation";

// 정적 빌드는 나중에 등록될 이름의 페이지를 미리 만들 수 없어서 이름을 쿼리로 넘김
export const cocktailDetailPath = (name: string) => `/cocktails/detail?name=${encodeRouteSegment(name)}`;

export const ingredientDetailPath = (name: string) => `/ingredients/detail?name=${encodeRouteSegment(name)}`;

export const storyDetailPath = (id: number) => `/stories/detail?id=${id}`;

export const storyEditPath = (id?: number) => (id === undefined ? "/stories/edit" : `/stories/edit?id=${id}`);

export const liquorDetailPath = (name: string) => `/liquors/detail?name=${encodeRouteSegment(name)}`;

export const memberPath = (nickName: string) => `/members/detail?nickName=${encodeRouteSegment(nickName)}`;

/** 재료 하나를 전통주로 바꾼 레시피 화면 */
export const swappedCocktailPath = (cocktailName: string, liquorName: string) =>
    `${cocktailDetailPath(cocktailName)}&swap=${encodeRouteSegment(liquorName)}`;

/** 추천 게임의 결과를 공유하는 화면. 고른 답은 주소에 넣지 않음 */
export const todayResultPath = (cocktailName: string) => `/today/detail?name=${encodeRouteSegment(cocktailName)}`;
