const buttonBase =
    "inline-flex min-h-[48px] items-center justify-center rounded-md px-5 font-semibold disabled:cursor-not-allowed disabled:opacity-50";

export const uiTokenStyles = {
    card: {
        imageFrame: "absolute inset-0 flex items-center justify-center bg-mist",
        picture: "flex h-[184px] items-end justify-center overflow-hidden rounded-md bg-mist pb-4 md:h-[206px]",
        title: "font-display text-lg font-semibold leading-snug md:text-[19px]",
        description: "text-sm text-muted",
    },
    search: {
        input: "min-h-[52px] w-full rounded-md border-[1.5px] border-navy bg-white px-4 text-base text-ink placeholder:text-muted",
    },
    button: {
        primary: `${buttonBase} bg-navy text-white hover:bg-navy/90`,
        secondary: `${buttonBase} border-[1.5px] border-navy bg-white text-navy hover:bg-mist`,
        accent: `${buttonBase} bg-brass-light text-ink hover:bg-brass-light/90`,
        text: "inline-flex min-h-[44px] items-center underline underline-offset-4",
    },
    heading: {
        page: "font-display text-[28px] font-semibold leading-snug md:text-4xl",
        section: "font-display text-[22px] font-semibold leading-snug md:text-[28px]",
    },
    layout: {
        // 화면 전체 폭을 쓰는 구역의 좌우 여백. 넓은 화면에서는 내용 폭을 1168px로 맞춤
        gutter: "px-4 sm:px-6 lg:px-[max(3.5rem,calc((100vw-1168px)/2))]",
        section: "py-8 space-y-10",
        grid: "grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 md:grid-cols-4 md:gap-x-6 md:gap-y-9",
    },
};
