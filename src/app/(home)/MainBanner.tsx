"use client";

import "swiper/css";
import "swiper/css/navigation";

import Image from "next/image";
import Link from "next/link";
import { Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";

export interface HomeBanner {
    imagePath: string;
    title: string;
    src: string;
    order: number;
}

export default function MainBanner({ banners }: { banners: HomeBanner[] }) {
    return (
        <section aria-label="배너" className={`${uiTokenStyles.layout.gutter} pt-8`}>
            <Swiper
                modules={[Navigation]}
                spaceBetween={16}
                slidesPerView={1}
                navigation={banners.length > 1}
                className="rounded-md [--swiper-navigation-color:#23211F]"
            >
                {banners.map((banner) => (
                    <SwiperSlide key={banner.order}>
                        <Link href={banner.src} className="relative block h-48 bg-okbit md:h-80">
                            <Image
                                src={banner.imagePath}
                                alt={banner.title || "배너"}
                                fill
                                sizes="100vw"
                                className="object-cover"
                            />
                        </Link>
                    </SwiperSlide>
                ))}
            </Swiper>
        </section>
    );
}
