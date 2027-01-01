import { monthLabel } from "./monthly";

/** 달을 새긴 붉은 도장 */
export default function MonthSeal({ month, className = "" }: { month: string; className?: string }) {
    return (
        <span
            className={`inline-flex items-center justify-center rounded-md bg-seokganju font-display font-semibold leading-none text-white outline outline-[1.5px] -outline-offset-4 outline-white/80 ${className}`}
        >
            {monthLabel(month)}
        </span>
    );
}
