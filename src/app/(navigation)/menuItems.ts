export interface MenuItem {
    href: string;
    label: string;
    /** 휴대폰 아래 메뉴에서 쓰는 짧은 이름 */
    shortLabel?: string;
    /** 한 메뉴에 묶인 화면. 목록 화면 위에 탭으로 보임 */
    tabs?: { href: string; label: string }[];
    /** 휴대폰에서는 아래 메뉴 대신 꼬리말에 둠 */
    isInFooter?: boolean;
}

export const MENU_ITEMS: MenuItem[] = [
    { href: "/", label: "홈" },
    {
        href: "/myingredients",
        label: "재료로 찾기",
        shortLabel: "재료 찾기",
        tabs: [
            { href: "/myingredients", label: "재료로 찾기" },
            { href: "/ingredients", label: "재료 사전" },
        ],
    },
    {
        href: "/cocktails",
        label: "칵테일",
        tabs: [
            { href: "/cocktails", label: "칵테일" },
            { href: "/recipes", label: "모두의 레시피" },
        ],
    },
    {
        href: "/liquors",
        label: "술",
        tabs: [
            { href: "/liquors", label: "우리 술" },
            { href: "/drinks", label: "술 노트" },
            { href: "/monthly", label: "이달의 우리 술" },
        ],
    },
    { href: "/today", label: "오늘의 한 잔", shortLabel: "한 잔 추천" },
    { href: "/stories", label: "이야기", isInFooter: true },
];

const isUnder = (href: string, path: string) => path === href || path.startsWith(`${href}/`);

export function isCurrentMenu({ href, tabs = [] }: MenuItem, path: string | null): boolean {
    if (!path) {
        return false;
    }
    return href === "/" ? path === "/" : isUnder(href, path) || tabs.some((tab) => isUnder(tab.href, path));
}
