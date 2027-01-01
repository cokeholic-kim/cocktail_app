export type Flavor = "sweet" | "sour" | "bitter" | "fizzy" | "fruity" | "fragrant" | "soft" | "deep";
export type Weather = "sunny" | "cloudy" | "rainy" | "stormy";
export type Place = "hanok" | "sea" | "forest" | "alley";

export interface Answer {
    label: string;
    /** 술병과 잔에 차는 술의 색 */
    color: string;
    /** 추천한 까닭을 말할 때 앞에 붙는 말 */
    because: string;
    wants: Partial<Record<Flavor, number>>;
    /** 우리 술 칵테일을 더 바라는 정도 */
    wantsLiquor?: number;
}

export interface Question {
    greeting: string;
    title: string;
    answers: Answer[];
}

interface WeatherAnswer extends Answer {
    weather: Weather;
    day: string;
}

interface PlaceAnswer extends Answer {
    place: Place;
    where: string;
}

const WEATHERS: WeatherAnswer[] = [
    {
        label: "햇볕 쨍쨍",
        color: "#EFBF55",
        because: "햇볕 쨍쨍한 기분이라",
        wants: { fizzy: 2, fruity: 2 },
        weather: "sunny",
        day: "햇볕 쨍쨍했던 하루",
    },
    {
        label: "구름 둥실",
        color: "#F6F0E4",
        because: "구름 둥실한 기분이라",
        wants: { soft: 3, fragrant: 1 },
        weather: "cloudy",
        day: "구름처럼 둥실둥실한 하루",
    },
    {
        label: "소나기 주룩",
        color: "#93B3A7",
        because: "소나기를 맞은 날이라",
        wants: { deep: 2, sweet: 2 },
        weather: "rainy",
        day: "소나기 같던 하루",
    },
    {
        label: "천둥 우르릉",
        color: "#CC2B3F",
        because: "천둥 치던 속을 풀려고",
        wants: { sour: 3, fizzy: 1 },
        weather: "stormy",
        day: "천둥이 치던 하루",
    },
];

const SNACKS: Answer[] = [
    { label: "꿀 바른 약과", color: "#C67A2C", because: "약과를 집었으니", wants: { sweet: 3, soft: 1 } },
    { label: "바삭한 김부각", color: "#4E5F45", because: "김부각을 집었으니", wants: { bitter: 3, deep: 1 } },
    { label: "매콤한 떡볶이", color: "#DB6B3C", because: "떡볶이를 집었으니", wants: { fizzy: 3, sweet: 1 } },
    { label: "제철 과일", color: "#F5AE86", because: "과일을 집었으니", wants: { fruity: 3, sour: 1 } },
];

const PLACES: PlaceAnswer[] = [
    {
        label: "한옥 대청마루",
        color: "#EBC66B",
        because: "한옥 마루를 골랐으니",
        wants: { fragrant: 1 },
        wantsLiquor: 3,
        place: "hanok",
        where: "한옥 마루에 앉아",
    },
    {
        label: "파도치는 바닷가",
        color: "#A9CDB8",
        because: "바닷가를 골랐으니",
        wants: { fruity: 2, sour: 2 },
        place: "sea",
        where: "바닷바람 맞으며",
    },
    {
        label: "솔향 나는 숲길",
        color: "#6F9A58",
        because: "숲길을 골랐으니",
        wants: { fragrant: 4 },
        place: "forest",
        where: "솔숲 길을 걷다가",
    },
    {
        label: "불빛 많은 밤골목",
        color: "#A3264F",
        because: "밤골목을 골랐으니",
        wants: { deep: 2, bitter: 2 },
        place: "alley",
        where: "불 켜진 밤골목에서",
    },
];

const TOASTS: Answer[] = [
    { label: "오늘도 수고했다", color: "#F0A892", because: "나를 토닥이려고", wants: { sweet: 2, soft: 2 } },
    { label: "내일은 내일의 나에게", color: "#F3C648", because: "훌훌 털어 버리려고", wants: { fizzy: 2, sour: 2 } },
    { label: "(조용히 한 모금)", color: "#87302C", because: "조용히 음미하려고", wants: { deep: 2, bitter: 2 } },
    { label: "다 같이 짠!", color: "#F0713A", because: "다 같이 신나려고", wants: { fruity: 2, fizzy: 2 } },
];

const PLACE_ORDER = 2;

export const QUESTIONS: Question[] = [
    { greeting: "어서 와요. 오늘 하루는 어땠어요?", title: "오늘 하루를 날씨로 치면?", answers: WEATHERS },
    { greeting: "빈속엔 안 돼요. 안주부터 내올게요.", title: "뭐부터 집을래요?", answers: SNACKS },
    { greeting: "눈을 감아 봐요. 하나, 둘, 셋.", title: "눈을 뜨니 어디예요?", answers: PLACES },
    { greeting: "거의 다 됐어요. 잔을 들어 볼까요?", title: "건배하며 한마디!", answers: TOASTS },
];

/** 질문 순서대로 고른 답의 번호 */
export type Choices = number[];

export const chosenAnswers = (choices: Choices): Answer[] =>
    choices.map((choice, index) => QUESTIONS[index].answers[choice]);

export const chosenWeather = (choices: Choices) => WEATHERS.at(choices[0] ?? WEATHERS.length)?.weather;
export const chosenPlace = (choices: Choices) => PLACES.at(choices[PLACE_ORDER] ?? PLACES.length)?.place;

/** 날씨와 장소로 만든 한 줄. 공유 그림에도 씀 */
export const sceneSentence = (choices: Choices) =>
    `${WEATHERS[choices[0]].day}, ${PLACES[choices[PLACE_ORDER]].where} 마시는 한 잔`;
