import Image from "next/image";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import DrinkCard from "./DrinkCard";
import { bylineOf, type Story, type StoryBlock } from "./story";

function Block({ block }: { block: StoryBlock }) {
    switch (block.type) {
        case "paragraph":
            return <p className="whitespace-pre-line">{block.text}</p>;
        case "heading":
            return <h2 className="pt-5 font-display text-2xl font-semibold leading-snug md:text-[28px]">{block.text}</h2>;
        case "quote":
            return (
                <blockquote className="whitespace-pre-line border-l-4 border-seokganju py-1 pl-5 font-display text-xl font-semibold leading-relaxed">
                    {block.text}
                </blockquote>
            );
        case "image":
            return (
                <figure>
                    <Image
                        src={block.path}
                        alt={block.caption}
                        width={1280}
                        height={960}
                        className="h-auto w-full rounded-md bg-okbit"
                    />
                    {block.caption && <figcaption className="mt-2 text-[15px] text-muted">{block.caption}</figcaption>}
                </figure>
            );
        case "ingredient":
        case "cocktail":
            return <DrinkCard type={block.type} name={block.name} />;
        default:
            // 서버에 새 조각이 먼저 생겨도 나머지 글은 보이게 함
            return null;
    }
}

/** 읽는 화면과 미리 보기에서 함께 씀 */
export default function StoryArticle({ story }: { story: Omit<Story, "id" | "status"> }) {
    return (
        <article>
            <header className="bg-okbit">
                <div className={`${uiTokenStyles.layout.gutter} py-8 md:py-12`}>
                    <div className="mx-auto max-w-[720px]">
                        <h1 className="text-balance font-display text-[32px] font-semibold leading-tight md:text-5xl md:leading-tight">
                            {story.title || "제목 없는 글"}
                        </h1>
                        {story.summary && <p className="mt-4 text-lg md:text-xl">{story.summary}</p>}
                        <p className="mt-4 text-muted">{bylineOf({ id: 0, ...story })}</p>
                    </div>
                </div>
            </header>
            {story.coverPath && (
                // 대표 사진이 제목 구역에 걸치게 해서 제목과 사진을 하나로 묶음
                <div className={`${uiTokenStyles.layout.gutter} bg-gradient-to-b from-okbit from-50% to-white to-50%`}>
                    <Image
                        src={story.coverPath}
                        alt=""
                        width={1280}
                        height={853}
                        priority
                        className="mx-auto max-h-[620px] w-full max-w-[960px] rounded-md object-cover"
                    />
                </div>
            )}
            <div className={`${uiTokenStyles.layout.gutter} py-9 md:py-12`}>
                <div className="mx-auto max-w-[720px] space-y-6 text-lg leading-[1.85]">
                    {story.blocks.map((block, index) => (
                        <Block key={index} block={block} />
                    ))}
                </div>
            </div>
        </article>
    );
}
