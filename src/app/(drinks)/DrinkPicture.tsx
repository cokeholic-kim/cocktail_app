import Image from "next/image";
import BottleDrawing from "./BottleDrawing";
import type { Drink } from "./drink";

/** 올린 사진이 있으면 사진을, 없으면 병 그림을 보여 줌 */
export default function DrinkPicture({ drink, className }: { drink: Pick<Drink, "id" | "kind" | "imagePath">; className: string }) {
    return drink.imagePath ? (
        <Image src={drink.imagePath} alt="" width={640} height={640} className={`object-contain ${className}`} />
    ) : (
        <BottleDrawing kind={drink.kind} id={drink.id} className={className} />
    );
}
