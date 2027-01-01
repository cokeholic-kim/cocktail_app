import type { ReactNode } from "react";

interface TextBoxProps {
    id: string;
    label: string;
    rows: number;
    maxLength: number;
    placeholder?: string;
    value: string;
    onChange: (value: string) => void;
    /** 상자 안 아래쪽에 놓는 단추 */
    children: ReactNode;
}

/** 글 쓰는 칸과 글자 수, 단추를 한 상자에 담음 */
export default function TextBox({ id, label, rows, maxLength, placeholder, value, onChange, children }: TextBoxProps) {
    return (
        <>
            <label htmlFor={id} className="mb-1.5 block font-semibold">
                {label}
            </label>
            <div className="overflow-hidden rounded-md border-[1.5px] border-ink bg-white has-[textarea:focus-visible]:outline has-[textarea:focus-visible]:outline-[3px] has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-seokganju">
                <textarea
                    id={id}
                    rows={rows}
                    maxLength={maxLength}
                    placeholder={placeholder}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    className="block w-full resize-none bg-white px-4 py-3 text-base text-ink [field-sizing:content] placeholder:text-muted focus-visible:outline-none"
                    style={{ minHeight: `calc(${rows} * 1lh + 1.5rem)` }}
                />
                <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 border-t border-line py-2 pl-4 pr-2">
                    <span className="mr-auto text-[15px] text-muted">
                        {value.length}/{maxLength}
                    </span>
                    {children}
                </div>
            </div>
        </>
    );
}
