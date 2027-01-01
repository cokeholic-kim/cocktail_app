import type { Metadata } from "next";
import { Hahmlet } from "next/font/google";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import { SITE_URL } from "./(common)/common";
import { TopNavigation } from "./(navigation)/topNavigation";
import { SectionTabs } from "./(navigation)/SectionTabs";
import { FooterNavigation } from "./(navigation)/footerNavigation";
import { LoginContextProvider } from "./(context)/LoginContext";

// 제목에만 쓰는 글꼴. 본문 글꼴 Pretendard는 위의 CSS로 불러옴
// 한글 글꼴은 글자 묶음별 파일로 나뉘어 있어 화면에 쓰인 묶음만 받도록 preload를 끔
const displayFont = Hahmlet({ weight: "700", preload: false, variable: "--font-display" });

export const viewport = {
    themeColor: "#ffffff",
    width: "device-width",
    initialScale: 1,
    minimumScale: 1,
    viewportFit: "cover",
};

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    // 칵테일, 레시피, 우리 술, 이야기 화면의 미리보기는 글마다 달라서 API가 따로 알려 줌
    openGraph: { type: "website", siteName: "술래", locale: "ko_KR", images: "/assets/share.png" },
    title: {
        template: "%s | 술래",
        default: "술래, 가진 재료로 찾는 칵테일",
    },
    description: "집에 있는 재료로 만들 수 있는 칵테일을 찾아 드려요.",
    manifest: "/manifest.json",
};

export default function RootLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="ko" className={displayFont.variable}>
            <body className="flex min-h-screen flex-col overflow-x-hidden font-body font-medium leading-relaxed">
                <LoginContextProvider>
                    <TopNavigation />
                    <SectionTabs />
                    <main className="flex w-full flex-1 flex-col">{children}</main>
                    <FooterNavigation />
                </LoginContextProvider>
            </body>
        </html>
    );
}
