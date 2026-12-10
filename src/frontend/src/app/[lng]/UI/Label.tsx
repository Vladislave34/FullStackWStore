import { FC, ReactNode } from "react";

type LabelProps = {
    handleClick?: (category: string | undefined) => void;
    children: ReactNode;
    category?: string;
}

const Label: FC<LabelProps> = ({ handleClick, children, category }) => {
    return (
        <button
            type="button"
            style={{
                background: "var(--tag)",
                border: "1px solid var(--border)",
                color: "var(--tag-text)",
            }}
            className="
                min-h-[44px] rounded-full text-xs sm:text-sm px-4 py-2
                flex justify-center items-center whitespace-nowrap shrink-0
                font-semibold cursor-pointer
                hover:bg-[var(--accent-soft)] hover:text-[var(--text)]
                active:scale-95 transition-all
                focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
            "
            onClick={() => handleClick?.(category)}
        >
            {children}
        </button>
    );
};

export default Label;
