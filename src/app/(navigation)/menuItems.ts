export const MENU_ITEMS = [
    { href: "/", label: "홈" },
    { href: "/today", label: "오늘의 한 잔" },
    { href: "/liquors", label: "우리 술" },
    { href: "/cocktails", label: "칵테일" },
    { href: "/drinks", label: "술 노트" },
    { href: "/recipes", label: "모두의 레시피" },
    { href: "/myingredients", label: "재료로 찾기" },
    { href: "/ingredients", label: "재료" },
    { href: "/stories", label: "이야기" },
] as const;

export function isCurrentMenu(href: string, path: string | null): boolean {
    if (!path) {
        return false;
    }
    return href === "/" ? path === "/" : path.startsWith(href);
}
