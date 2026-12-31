import type { InputHTMLAttributes, ReactNode } from "react";
import { uiTokenStyles } from "./uiTokens";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
    name: string;
    label: string;
    error?: string | null;
    /** 이름표 오른쪽에 놓을 단추 */
    action?: ReactNode;
}

export default function TextField({ name, label, error, action, ...inputProps }: TextFieldProps) {
    const errorId = `${name}-error`;

    return (
        <div>
            <div className="mb-1.5 flex items-end justify-between">
                <label htmlFor={name} className="font-semibold">
                    {label}
                </label>
                {action}
            </div>
            <input
                {...inputProps}
                id={name}
                name={name}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : inputProps["aria-describedby"]}
                className={uiTokenStyles.search.input}
            />
            {error && (
                <p id={errorId} className="mt-1.5 text-[15px] text-danger">
                    {error}
                </p>
            )}
        </div>
    );
}
