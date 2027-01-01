import { RiStarFill } from "react-icons/ri";

/** 별 다섯 개로 보여 주는 점수. 평균처럼 소수면 마지막 별을 그만큼만 채움 */
export default function Stars({ rating, className = "h-5 w-5" }: { rating: number; className?: string }) {
    return (
        <span role="img" aria-label={`별 다섯 개 가운데 ${rating}개`} className="inline-flex">
            {[0, 1, 2, 3, 4].map((index) => (
                <span key={index} className={`relative block ${className}`}>
                    <RiStarFill aria-hidden="true" className="absolute h-full w-full text-line-strong" />
                    <span
                        className="absolute h-full overflow-hidden"
                        style={{ width: `${Math.min(1, Math.max(0, rating - index)) * 100}%` }}
                    >
                        <RiStarFill aria-hidden="true" className={`text-seokganju ${className}`} />
                    </span>
                </span>
            ))}
        </span>
    );
}
