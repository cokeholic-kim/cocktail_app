"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { splitDescription } from "@/app/(common)/cocktailText";
import GlassDrawing from "@/app/(common)/components/GlassDrawing";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { cocktailDetailPath } from "@/app/(common)/detailPaths";
import type { Liquor } from "@/app/(common)/liquorSwap";
import { BARTENDER_MS, bartenderFrame, QUICK_START_MS } from "./bartenderFrame";
import PourButton from "./PourButton";
import { type Choices, chosenAnswers, chosenPlace, chosenWeather, QUESTIONS, sceneSentence } from "./questions";
import { createRecommender, pouredProof, type Recommended, type Recommender } from "./recommend";
import ShareResult from "./ShareResult";
import TodayStage from "./TodayStage";
import TodayScene, { drinkRimY } from "./TodayScene";
import { useFrameTime } from "./useFrameTime";

/** 술을 따르고 다음 질문으로 넘어가기까지 */
const STREAM_MS = 560;
const NEXT_MS = 850;
const MIN_POUR = 0.02;
/** "다른 한 잔"으로 돌려 보는 수 */
const PICK_COUNT = 8;
const SHOWN_INGREDIENTS = 4;
const HEADING = "font-display text-[26px] font-semibold leading-snug focus:outline-none md:text-4xl";

type Step = "intro" | "question" | "pour" | "shake" | "result";

interface Game {
    step: Step;
    /** 지금 묻는 질문의 번호 */
    asked: number;
    choices: Choices;
    pour: number;
    pick: number;
}

const START: Game = { step: "intro", asked: 0, choices: [], pour: 0, pick: 0 };

const today = () => new Date().toLocaleDateString("sv-SE");

function pourMessage(pour: number): string {
    if (pour < MIN_POUR) {
        return "누르고 있다가 원하는 도수에서 떼세요";
    }
    const feeling =
        pour < 0.3
            ? "살짝 기분만"
            : pour < 0.6
              ? "딱 기분 좋게"
              : pour < 0.85
                ? "제법 진하게"
                : "아주 진하게. 물도 한 잔 같이 드릴게요";
    return `${pouredProof(pour)}도쯤, ${feeling}`;
}

function Bottle({ color }: { color: string }) {
    return (
        <svg
            viewBox="0 0 40 80"
            aria-hidden="true"
            className="h-[60px] w-[30px] shrink-0 origin-[50%_80%] text-ink transition-transform duration-200 [@media(hover:hover)]:group-hover:rotate-[24deg] group-aria-pressed:rotate-[24deg]"
        >
            <g stroke="currentColor" strokeWidth="2.6">
                <path d="M15 6H25V26Q36 34 36 50V70Q36 76 30 76H10Q4 76 4 70V50Q4 34 15 26Z" fill={color} />
                <path d="M13 2H27V10H13Z" fill="#8F3B2C" />
            </g>
            <path d="M10 50V66" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity=".75" />
        </svg>
    );
}

interface QuestionPanelProps {
    index: number;
    onChoose: (answer: number) => void;
    onBack: () => void;
}

function QuestionPanel({ index, onChoose, onBack }: QuestionPanelProps) {
    const [chosen, setChosen] = useState<number | null>(null);
    const { greeting, title, answers } = QUESTIONS[index];

    return (
        <>
            <div>
                <p className="text-muted">{greeting}</p>
                <h1 tabIndex={-1} className={HEADING}>
                    {title}
                </h1>
            </div>
            <ul className="grid grid-cols-2 gap-2.5">
                {answers.map(({ label, color }, answer) => (
                    <li key={label}>
                        <button
                            type="button"
                            aria-pressed={chosen === answer}
                            className="group flex h-full min-h-[84px] w-full items-center gap-2.5 rounded-md bg-okbit px-3 py-2.5 text-left font-semibold leading-snug transition-colors hover:bg-noerok-pale aria-pressed:bg-chija"
                            onClick={() => {
                                if (chosen === null) {
                                    setChosen(answer);
                                    onChoose(answer);
                                }
                            }}
                        >
                            <Bottle color={color} />
                            {label}
                        </button>
                    </li>
                ))}
            </ul>
            <button
                type="button"
                className={`${uiTokenStyles.button.text} self-start`}
                disabled={chosen !== null}
                onClick={onBack}
            >
                {index > 0 ? "앞 질문으로" : "처음으로"}
            </button>
        </>
    );
}

interface ResultPanelProps {
    choices: Choices;
    drink: Recommended;
    liquorDrink?: Recommended;
    recommender: Recommender;
    stage: React.RefObject<HTMLDivElement | null>;
    onNext: () => void;
    onRestart: () => void;
}

function ResultPanel({ choices, drink, liquorDrink, recommender, stage, onNext, onRestart }: ResultPanelProps) {
    const { cocktail } = drink;
    const names = cocktail.ingredients.map(({ ingredientName }) => ingredientName);
    const sentence = sceneSentence(choices);
    const facts = [
        ...recommender.reasons(choices, drink).map(({ because, flavor }) => [because, flavor]),
        ["따라 주신 만큼", `약 ${cocktail.proof}도`],
    ];

    return (
        <>
            <div>
                <p className="text-muted">{sentence}</p>
                <h1
                    tabIndex={-1}
                    className="font-display text-[34px] font-semibold leading-tight focus:outline-none md:text-5xl"
                >
                    {cocktail.cocktailName}
                </h1>
                <p className="mt-2">{splitDescription(cocktail.description).intro}</p>
            </div>
            <dl className="border-t border-line">
                {facts.map(([because, flavor]) => (
                    <div key={because} className="flex justify-between gap-4 border-b border-line py-2">
                        <dt>{because}</dt>
                        <dd className="shrink-0 font-semibold">{flavor}</dd>
                    </div>
                ))}
            </dl>
            <p className="text-[15px] text-muted">
                들어가는 것: {names.slice(0, SHOWN_INGREDIENTS).join(", ")}
                {names.length > SHOWN_INGREDIENTS && " 등"}
            </p>
            <div className="flex flex-wrap gap-2.5">
                <Link href={cocktailDetailPath(cocktail.cocktailName)} className={uiTokenStyles.button.primary}>
                    만드는 법 보기
                </Link>
                <ShareResult cocktail={cocktail} sentence={sentence} stage={stage} />
                <button type="button" className={uiTokenStyles.button.secondary} onClick={onNext}>
                    다른 한 잔
                </button>
            </div>
            {liquorDrink && (
                <Link
                    href={cocktailDetailPath(liquorDrink.cocktail.cocktailName)}
                    className="flex items-center gap-3.5 rounded-md bg-noerok px-4 py-3.5 text-white hover:bg-noerok/90"
                >
                    <span className="rounded-md bg-okbit p-1 text-ink">
                        <GlassDrawing cocktail={liquorDrink.cocktail} className="h-[62px] w-[46px]" />
                    </span>
                    <span>
                        우리 술로 마신다면
                        <strong className="block text-lg font-semibold">
                            {liquorDrink.cocktail.cocktailName}
                        </strong>약 {liquorDrink.cocktail.proof}도
                    </span>
                </Link>
            )}
            <button type="button" className={`${uiTokenStyles.button.text} self-start`} onClick={onRestart}>
                처음부터 다시
            </button>
        </>
    );
}

interface TodayGameProps {
    cocktails: Cocktail[];
    liquors: Liquor[];
}

export default function TodayGame({ cocktails, liquors }: TodayGameProps) {
    const [game, setGame] = useState(START);
    const [streamColor, setStreamColor] = useState<string | null>(null);
    const [isPouring, setIsPouring] = useState(false);
    const stage = useRef<HTMLDivElement>(null);
    const panel = useRef<HTMLDivElement>(null);
    const timers = useRef<number[]>([]);
    const { step, asked, choices, pour, pick } = game;
    // 화면이 바뀔 때마다 1씩 늘어남
    const [screen, setScreen] = useState(0);
    const isFirstScreen = screen === 0;

    const recommender = useMemo(() => createRecommender(cocktails, liquors, today()), [cocktails, liquors]);
    const isPicked = step === "shake" || step === "result";
    const ranked = useMemo(
        () => (isPicked ? recommender.rank(choices, pour) : []),
        [isPicked, recommender, choices, pour]
    );
    const drink = ranked.at(pick % Math.min(PICK_COUNT, ranked.length || 1));

    const go = (next: Partial<Game>) => {
        setGame((current) => ({ ...current, ...next }));
        setScreen((current) => current + 1);
    };

    useEffect(() => {
        const waiting = timers.current;
        return () => waiting.forEach((id) => window.clearTimeout(id));
    }, []);

    // 단추가 사라지므로 새 화면의 제목으로 초점을 옮김
    useEffect(() => {
        if (!isFirstScreen) {
            panel.current?.querySelector("h1")?.focus({ preventScroll: true });
            window.scrollTo(0, 0);
        }
    }, [screen, isFirstScreen]);

    const choose = (answer: number) => {
        setGame((current) => ({ ...current, choices: [...choices, answer] }));
        setStreamColor(QUESTIONS[asked].answers[answer].color);
        const next: Partial<Game> = asked + 1 < QUESTIONS.length ? { asked: asked + 1 } : { step: "pour" };
        timers.current = [
            window.setTimeout(() => setStreamColor(null), STREAM_MS),
            window.setTimeout(() => go(next), NEXT_MS),
        ];
    };

    const showResult = () => go({ step: "result" });
    const time = useFrameTime({
        run: step === "shake" ? screen : null,
        from: pick > 0 ? QUICK_START_MS : 0,
        until: BARTENDER_MS,
        onEnd: showResult,
    });
    const frame = step === "shake" && drink ? bartenderFrame(time, drinkRimY(drink.cocktail)) : null;

    return (
        <TodayStage
            isTall={step === "shake"}
            stageRef={stage}
            panelRef={panel}
            scene={
                <TodayScene
                    weather={chosenWeather(choices)}
                    place={chosenPlace(choices)}
                    colors={chosenAnswers(choices).map(({ color }) => color)}
                    pour={pour}
                    frame={frame}
                    streamColor={isPouring && pour < 1 ? "#FFF8E3" : streamColor}
                    cocktail={drink?.cocktail}
                />
            }
        >
            {step === "intro" && (
                <>
                    <h1
                        tabIndex={-1}
                        className="font-display text-[34px] font-semibold leading-tight focus:outline-none md:text-5xl"
                    >
                        달토끼의 한 잔
                    </h1>
                    <p>
                        달토끼 주모가 오늘 기분에 꼭 맞는 칵테일을 골라 드려요. 마음 가는 술병을 골라 잔을 채워 보세요.
                    </p>
                    <button
                        type="button"
                        className={`${uiTokenStyles.button.primary} self-start`}
                        onClick={() => go({ ...START, step: "question" })}
                    >
                        주막에 들어가기
                    </button>
                    <p className="text-[15px] text-muted">1분이면 끝나요. 고른 답은 어디에도 저장하지 않아요.</p>
                </>
            )}
            {step === "question" && (
                <QuestionPanel
                    key={screen}
                    index={asked}
                    onChoose={choose}
                    onBack={() => go(asked > 0 ? { asked: asked - 1, choices: choices.slice(0, -1) } : START)}
                />
            )}
            {step === "pour" && (
                <>
                    <div>
                        <p className="text-muted">이제 술을 따를게요. 오래 누를수록 독해져요.</p>
                        <h1 tabIndex={-1} className={HEADING}>
                            얼마나 진하게 마실래요?
                        </h1>
                    </div>
                    <p className="font-semibold">{pourMessage(pour)}</p>
                    <PourButton
                        pour={pour}
                        onPour={(next) => setGame((current) => ({ ...current, pour: next }))}
                        onPouringChange={setIsPouring}
                    />
                    <div className="flex flex-wrap gap-2.5">
                        <button
                            type="button"
                            className={uiTokenStyles.button.secondary}
                            onClick={() => setGame((current) => ({ ...current, pour: 0 }))}
                        >
                            비우고 다시
                        </button>
                        <button
                            type="button"
                            className={uiTokenStyles.button.secondary}
                            disabled={pour < MIN_POUR}
                            onClick={() => go({ step: "shake", pick: 0 })}
                        >
                            이만큼이면 됐어요
                        </button>
                    </div>
                </>
            )}
            {frame && (
                <>
                    <div>
                        <p className="text-muted">달토끼 주모가 솜씨를 부려요.</p>
                        <h1 tabIndex={-1} className={HEADING}>
                            {frame.cue}
                        </h1>
                    </div>
                    <button type="button" className={`${uiTokenStyles.button.text} self-start`} onClick={showResult}>
                        바로 결과 보기
                    </button>
                </>
            )}
            {step === "result" && drink && (
                <ResultPanel
                    choices={choices}
                    drink={drink}
                    liquorDrink={drink.isLiquor ? undefined : ranked.find(({ isLiquor }) => isLiquor)}
                    recommender={recommender}
                    stage={stage}
                    onNext={() => go({ step: "shake", pick: pick + 1 })}
                    onRestart={() => go(START)}
                />
            )}
        </TodayStage>
    );
}
