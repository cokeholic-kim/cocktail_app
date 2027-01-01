"use client";

import "swiper/css";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { RiArrowLeftSLine, RiArrowRightSLine, RiPauseFill, RiPlayFill } from "react-icons/ri";
import type { Swiper as SwiperInstance } from "swiper";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { findCocktails } from "@/app/(common)/cocktailFinder";
import CocktailPicture from "@/app/(common)/components/CocktailPicture";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { storyDetailPath } from "@/app/(common)/detailPaths";
import { applySwap, findLiquorCocktails, type Liquor } from "@/app/(common)/liquorSwap";
import { usePantry } from "@/app/(common)/usePantry";
import DrinkPicture from "@/app/(drinks)/DrinkPicture";
import { MONTHLY_PATH, monthLabel, type Monthly } from "@/app/(monthly)/monthly";
import { RabbitPicture } from "@/app/(today)/today/sceneArt";
import type { StorySummary } from "@/app/(stories)/story";

const DELAY = 6000;
const GLASS_COUNT = 3;
const CONTROL_STYLE = "inline-flex h-11 w-10 items-center justify-center";

/** 관리자가 등록한 그림 배너 */
export interface HomeBanner {
    imagePath: string;
    title: string;
    src: string;
    order: number;
}

interface SlideProps {
    /** 바탕과 글자 색 */
    color: string;
    title: ReactNode;
    description: string;
    link: { href: string; label: string; style: string };
    picture?: ReactNode;
    isFirst?: boolean;
}

function Slide({ color, title, description, link, picture, isFirst = false }: SlideProps) {
    const Title = isFirst ? "h1" : "h2";
    return (
        <div
            className={`${uiTokenStyles.layout.gutter} flex h-full min-h-[280px] items-center justify-between gap-5 pb-16 pt-7 md:min-h-[340px] md:gap-14 md:py-10 ${color}`}
        >
            <div className="flex min-w-0 flex-1 flex-col items-start gap-3 md:gap-4">
                <Title className="font-display text-[26px] font-semibold leading-tight md:text-[40px]">{title}</Title>
                <p className="line-clamp-2 md:text-lg">{description}</p>
                <Link href={link.href} className={`mt-1 ${link.style}`}>
                    {link.label}
                </Link>
            </div>
            {picture}
        </div>
    );
}

/** 장식으로 보여 주는 잔 그림. 좁은 화면에서는 하나만 */
function Glasses({ cocktails }: { cocktails: Cocktail[] }) {
    return (
        <div aria-hidden="true" className="flex shrink-0 gap-8">
            {cocktails.slice(0, GLASS_COUNT).map((cocktail, index) => (
                <div key={cocktail.cocktailName} className={index > 0 ? "hidden md:block" : ""}>
                    <CocktailPicture cocktail={cocktail} className="h-[120px] w-[84px] md:h-[170px] md:w-[130px]" />
                    <p className="mt-2 hidden text-center font-display text-lg font-semibold md:block">{cocktail.cocktailName}</p>
                </div>
            ))}
        </div>
    );
}

interface MainBannerProps {
    cocktails: Cocktail[];
    liquors: Liquor[];
    monthly: Monthly | null;
    stories: StorySummary[];
    banners: HomeBanner[];
}

/** 홈 맨 위에서 옆으로 넘기는 배너 */
export default function MainBanner({ cocktails, liquors, monthly, stories, banners }: MainBannerProps) {
    const { owned } = usePantry();
    const { ready } = findCocktails(cocktails, owned, liquors);
    const readyCocktails = ready.map(({ cocktail, swap }) => (swap ? applySwap(cocktail, swap) : cocktail));
    const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
    const [current, setCurrent] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const story = stories.at(0);
    const pick = monthly?.current;
    const { accent, primary, secondary } = uiTokenStyles.button;

    const slides: { key: string; content: ReactNode }[] = [
        {
            key: "pantry",
            content: (
                <Slide
                    isFirst
                    color="bg-noerok text-white"
                    title={
                        <>
                            집에 있는 재료로
                            <br />뭘 만들 수 있을까요?
                        </>
                    }
                    description={
                        ready.length > 0
                            ? `고른 재료로 지금 ${ready.length}잔을 만들 수 있어요.`
                            : "가진 재료를 고르면 만들 수 있는 칵테일을 찾아 드려요."
                    }
                    link={
                        ready.length > 0
                            ? { href: "/myingredients?view=result", label: `${ready.length}잔 모두 보기`, style: accent }
                            : { href: "/myingredients", label: "내 재료 고르기", style: accent }
                    }
                    picture={<Glasses cocktails={ready.length > 0 ? readyCocktails : cocktails} />}
                />
            ),
        },
        ...(monthly && pick
            ? [
                  {
                      key: "monthly",
                      content: (
                          <Slide
                              color="bg-seokganju text-white"
                              title={
                                  <>
                                      {monthLabel(monthly.month)}의 우리 술,
                                      <br />
                                      {pick.drink.name}
                                  </>
                              }
                              description="같은 술을 마셔 보고 서로의 노트를 나눠요."
                              link={{ href: MONTHLY_PATH, label: "함께 마시기", style: accent }}
                              picture={
                                  <span className="shrink-0 rounded-md bg-okbit px-3 py-4 md:mr-60 md:px-12 md:py-5">
                                      <DrinkPicture drink={pick.drink} className="h-[130px] w-[72px] text-ink md:h-[220px] md:w-[130px]" />
                                  </span>
                              }
                          />
                      ),
                  },
              ]
            : []),
        {
            key: "today",
            content: (
                <Slide
                    color="bg-chija text-ink"
                    title={
                        <>
                            오늘 기분엔
                            <br />
                            어떤 한 잔일까요?
                        </>
                    }
                    description="달토끼 주모가 몇 가지만 묻고 꼭 맞는 칵테일을 흔들어 드려요."
                    link={{ href: "/today", label: "한 잔 골라 받기", style: primary }}
                    picture={<RabbitPicture className="h-[150px] w-[92px] self-end md:mr-60 md:h-[260px] md:w-[180px]" />}
                />
            ),
        },
        // 이달의 우리 술이 있으면 우리 술 소개는 그 배너가 대신함
        ...(pick
            ? []
            : [
                  {
                      key: "liquor",
                      content: (
                          <Slide
                              color="bg-seokganju text-white"
                              title={
                                  <>
                                      안동소주, 문배주
                                      <br />
                                      우리 술로 한 잔
                                  </>
                              }
                              description="전국의 우리 술과 그 술로 만드는 칵테일을 모았어요."
                              link={{ href: "/liquors", label: "우리 술 둘러보기", style: accent }}
                              picture={<Glasses cocktails={findLiquorCocktails(cocktails, liquors)} />}
                          />
                      ),
                  },
              ]),
        {
            key: "recipes",
            content: (
                <Slide
                    color="bg-chija text-ink"
                    title={
                        <>
                            내가 만든 한 잔을
                            <br />
                            모두와 나눠요
                        </>
                    }
                    description="나만의 레시피를 올리고 사람들의 반응을 받아 보세요."
                    link={{ href: "/recipes", label: "모두의 레시피 보기", style: primary }}
                    picture={<Glasses cocktails={cocktails.slice(GLASS_COUNT)} />}
                />
            ),
        },
        ...(story
            ? [
                  {
                      key: "story",
                      content: (
                          <Slide
                              color="bg-okbit text-ink"
                              title={<span className="line-clamp-2">{story.title}</span>}
                              description={story.summary || "우리 술 이야기에 새 글이 올라왔어요."}
                              link={{ href: storyDetailPath(story.id), label: "이야기 읽기", style: secondary }}
                              picture={
                                  story.coverPath && (
                                      <Image
                                          src={story.coverPath}
                                          alt=""
                                          width={640}
                                          height={427}
                                          className="h-[120px] w-[100px] shrink-0 rounded-md object-cover md:h-[250px] md:w-[400px]"
                                      />
                                  )
                              }
                          />
                      ),
                  },
              ]
            : []),
        ...banners.map(({ order, src, imagePath, title }) => ({
            key: `banner-${order}`,
            content: (
                <Link href={src} className="relative block h-full min-h-[280px] bg-okbit md:min-h-[340px]">
                    <Image src={imagePath} alt={title || "배너"} fill sizes="100vw" className="object-cover" />
                </Link>
            ),
        })),
    ];

    return (
        <section aria-label="배너" className="relative">
            <Swiper
                modules={[Autoplay]}
                rewind
                autoplay={{ delay: DELAY, pauseOnMouseEnter: true }}
                onSwiper={(created) => {
                    setSwiper(created);
                    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                        created.autoplay.stop();
                    }
                }}
                onSlideChange={({ activeIndex }) => setCurrent(activeIndex)}
                onAutoplayStart={() => setIsPlaying(true)}
                onAutoplayStop={() => setIsPlaying(false)}
                // 키보드로 배너 안을 보는 동안 저절로 넘어가지 않게 함
                onFocusCapture={() => swiper?.autoplay.stop()}
            >
                {slides.map(({ key, content }, index) => (
                    <SwiperSlide key={key} className="!h-auto">
                        <div inert={index !== current} className="h-full">
                            {content}
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>
            <div className="pointer-events-none absolute inset-x-0 bottom-3 z-[1] md:bottom-4">
                <div className={`${uiTokenStyles.layout.gutter} flex justify-end`}>
                    <div className="pointer-events-auto flex items-center rounded-full bg-ink/75 px-1.5 text-[15px] text-white">
                        <button type="button" aria-label="이전 배너" className={CONTROL_STYLE} onClick={() => swiper?.slidePrev()}>
                            <RiArrowLeftSLine aria-hidden="true" size={22} />
                        </button>
                        <span className="min-w-[36px] text-center tabular-nums">
                            {current + 1} / {slides.length}
                        </span>
                        <button type="button" aria-label="다음 배너" className={CONTROL_STYLE} onClick={() => swiper?.slideNext()}>
                            <RiArrowRightSLine aria-hidden="true" size={22} />
                        </button>
                        <button
                            type="button"
                            aria-label={isPlaying ? "배너 멈추기" : "배너 저절로 넘기기"}
                            className={CONTROL_STYLE}
                            onClick={() => (isPlaying ? swiper?.autoplay.stop() : swiper?.autoplay.start())}
                        >
                            {isPlaying ? <RiPauseFill aria-hidden="true" size={19} /> : <RiPlayFill aria-hidden="true" size={19} />}
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
