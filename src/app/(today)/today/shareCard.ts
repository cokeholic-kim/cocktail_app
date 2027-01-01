import type { Cocktail } from "@/app/(cocktails)/typeinterface";

const WIDTH = 1080;
const HEIGHT = 1350;
const SCENE_HEIGHT = 936;
const LEFT = 54;
const MAX_TEXT_WIDTH = 970;
// 한글 이름을 지키지 못하는 기기가 있어 영문으로 둠
const FILE_NAME = "soolae-today.png";
const INVITATION = "술래에서 나도 한 잔 골라 보기";

export interface ShareCard {
    /** 미리 보기에 쓰는 주소. 보안 설정이 blob 주소의 그림을 막아 data 주소를 씀 */
    src: string;
    file: File;
}

async function sceneImage(scene: SVGSVGElement): Promise<HTMLImageElement> {
    const copy = scene.cloneNode(true) as SVGSVGElement;
    copy.querySelectorAll('[data-share="skip"]').forEach((element) => element.remove());
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", String(WIDTH));
    copy.setAttribute("height", String(SCENE_HEIGHT));
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
    await image.decode();
    return image;
}

/** 지금 장면 아래에 칵테일 이름을 적은 그림. 고른 답은 날씨와 장소 한 줄만 들어감 */
export async function drawShareCard(scene: SVGSVGElement, cocktail: Cocktail, sentence: string): Promise<ShareCard> {
    const body = getComputedStyle(document.body).fontFamily;
    const display = `${getComputedStyle(document.documentElement).getPropertyValue("--font-display")}, serif`;
    const facts = `약 ${cocktail.proof}도, ${cocktail.ingredients.map(({ ingredientName }) => ingredientName).join(", ")}`;
    // 글꼴을 받지 못하면 기기의 글꼴로 그림
    const [image] = await Promise.all([
        sceneImage(scene),
        Promise.allSettled([
            document.fonts.load(`700 96px ${display}`, cocktail.cocktailName),
            document.fonts.load(`500 38px ${body}`, sentence + facts),
            document.fonts.load(`700 38px ${body}`, INVITATION),
        ]),
    ]);

    const canvas = document.createElement("canvas");
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const context = canvas.getContext("2d");
    if (!context) {
        throw new Error("canvas를 쓸 수 없음");
    }
    const write = (text: string, y: number, weight: number, startSize: number, font: string, color: string) => {
        let size = startSize;
        context.fillStyle = color;
        do {
            context.font = `${weight} ${size}px ${font}`;
            size -= 1;
        } while (context.measureText(text).width > MAX_TEXT_WIDTH && size > 20);
        context.fillText(text, LEFT, y, MAX_TEXT_WIDTH);
    };
    context.fillStyle = "#FFFFFF";
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.drawImage(image, 0, 0, WIDTH, SCENE_HEIGHT);
    write(sentence, 1012, 500, 38, body, "#46433D");
    write(cocktail.cocktailName, 1120, 700, 96, display, "#23211F");
    write(facts, 1186, 500, 34, body, "#46433D");
    context.fillStyle = "#2C574A";
    context.fillRect(0, 1238, WIDTH, HEIGHT - 1238);
    write(INVITATION, 1307, 700, 38, body, "#FFFFFF");

    const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((result) => (result ? resolve(result) : reject(new Error("그림을 만들지 못함"))), "image/png")
    );
    return {
        src: canvas.toDataURL("image/png"),
        file: new File([blob], FILE_NAME, { type: "image/png" }),
    };
}
