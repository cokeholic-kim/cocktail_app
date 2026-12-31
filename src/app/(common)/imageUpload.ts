import { postForm } from "./memberApi";

const LONG_SIDE = 1600;
const QUALITY = 0.85;

const ERROR_MESSAGES: Record<number, string> = {
    601: "JPG, PNG, WebP 사진만 올릴 수 있어요.",
    602: "사진이 너무 커요. 더 작은 사진을 골라 주세요.",
    603: "하루에 올릴 수 있는 사진 수를 넘었어요. 내일 다시 올려 주세요.",
};

/** 휴대폰 사진은 커서 서버 한도를 넘기 쉬우므로 보내기 전에 줄임. 촬영 장소 같은 숨은 정보도 이때 빠짐 */
async function shrink(file: File): Promise<Blob> {
    const bitmap = await createImageBitmap(file);
    const ratio = Math.min(1, LONG_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const context = canvas.getContext("2d");
    if (!context) {
        throw new Error("Canvas is not available");
    }
    // JPEG는 투명을 담지 못해 흰 바탕에 그림
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Image encoding failed"))), "image/jpeg", QUALITY);
    });
}

export type UploadResult = { imagePath: string; error: null } | { imagePath: null; error: string };

/** 사진을 줄여 path의 API에 올리고 화면에서 쓸 주소를 돌려줌 */
export async function uploadImage(file: File, path = "/image/upload"): Promise<UploadResult> {
    let photo: Blob;
    try {
        photo = await shrink(file);
    } catch {
        return { imagePath: null, error: ERROR_MESSAGES[601] };
    }
    const form = new FormData();
    form.append("image", photo, "photo.jpg");
    const result = await postForm<{ imagePath: string }>(path, form);
    if (!result.ok || !result.body) {
        return { imagePath: null, error: ERROR_MESSAGES[result.code] ?? "사진을 올리지 못했어요. 잠시 뒤 다시 시도해 주세요." };
    }
    return { imagePath: result.body.imagePath, error: null };
}
