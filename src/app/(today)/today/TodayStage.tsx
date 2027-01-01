import type { ReactNode, Ref } from "react";

interface TodayStageProps {
    scene: ReactNode;
    /** 휴대폰에서 그림을 더 크게 보여 줌 */
    isTall?: boolean;
    stageRef?: Ref<HTMLDivElement>;
    panelRef?: Ref<HTMLDivElement>;
    children: ReactNode;
}

/** 휴대폰은 위아래, 넓은 화면은 좌우로 그림과 내용을 나눔 */
export default function TodayStage({ scene, isTall = false, stageRef, panelRef, children }: TodayStageProps) {
    return (
        <div className="grid flex-1 grid-rows-[auto_1fr] md:min-h-[620px] md:grid-cols-[1.1fr_1fr] md:grid-rows-1">
            <div
                ref={stageRef}
                className={`relative overflow-hidden bg-noerok transition-[height] duration-500 md:h-auto ${isTall ? "h-[52svh] sm:h-[56svh]" : "h-[clamp(210px,36svh,380px)] sm:h-[56svh]"}`}
            >
                {scene}
            </div>
            <div
                ref={panelRef}
                className="mx-auto flex w-full min-w-0 max-w-[620px] flex-col gap-4 px-4 pb-8 pt-5 sm:px-6 md:justify-center md:gap-5 md:px-12 md:py-10"
            >
                {children}
            </div>
        </div>
    );
}
