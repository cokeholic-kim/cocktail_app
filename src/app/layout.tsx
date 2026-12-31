import type { Metadata } from "next";
import { Hahmlet, IBM_Plex_Sans_KR } from "next/font/google";
import "./globals.css";
import { TopNavigation } from "./(navigation)/topNavigation";
import { FooterNavigation } from "./(navigation)/footerNavigation";
import { LoginContextProvider } from "./(context)/LoginContext";

// 한글 글꼴은 글자 묶음별 파일로 나뉘어 있어 화면에 쓰인 묶음만 받도록 preload를 끔
// 획이 가늘면 Windows의 일반 해상도 화면에서 글자가 울퉁불퉁해 보여서 본문은 500, 강조와 제목은 700을 씀
const bodyFont = IBM_Plex_Sans_KR({ weight: ["500", "700"], preload: false, variable: "--font-body" });
const displayFont = Hahmlet({ weight: "700", preload: false, variable: "--font-display" });

export const viewport = {
    themeColor: "#ffffff",
    width: "device-width",
    initialScale: 1,
    minimumScale: 1,
    viewportFit: "cover",
};

export const metadata: Metadata = {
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
        <html lang="ko" className={`${bodyFont.variable} ${displayFont.variable}`}>
            <body className="flex min-h-screen flex-col overflow-x-hidden font-body font-medium leading-relaxed">
                <LoginContextProvider>
                    <TopNavigation />
                    <main className="flex w-full flex-1 flex-col">{children}</main>
                    <FooterNavigation />
                </LoginContextProvider>
            </body>
        </html>
    );
}
