import { useId } from "react";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";

interface SearchBoxProps {
    label: string;
    placeHolder: string;
    value: string;
    setSearchValue: (value: string) => void;
    /** 이름표를 화면에는 숨기고 화면 읽기에만 알림 */
    hideLabel?: boolean;
}

function SearchBox({ label, placeHolder, value, setSearchValue, hideLabel = false }: SearchBoxProps) {
    const id = useId();

    return (
        <form className="max-w-[560px]" role="search" onSubmit={(event) => event.preventDefault()}>
            <label htmlFor={id} className={hideLabel ? "sr-only" : "mb-2 block font-semibold"}>
                {label}
            </label>
            <input
                id={id}
                className={uiTokenStyles.search.input}
                type="search"
                autoComplete="off"
                placeholder={placeHolder}
                value={value}
                onChange={(event) => setSearchValue(event.target.value)}
            />
        </form>
    );
}

export default SearchBox;
