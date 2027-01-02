import { OPERATOR_EMAIL } from "../operator";

export default function OperatorContact() {
    return (
        <p>
            문의: 술래 운영자{" "}
            <a href={`mailto:${OPERATOR_EMAIL}`} className="underline underline-offset-4">
                {OPERATOR_EMAIL}
            </a>
        </p>
    );
}
