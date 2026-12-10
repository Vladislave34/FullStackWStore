import { FC, ReactNode } from "react";

type ButtonProps = {
    handleClick?: () => void;
    children: ReactNode;
}

const Button: FC<ButtonProps> = ({ handleClick, children }) => {
    return (
        <button
            type="button"
            onClick={handleClick}
            className="
                min-h-[44px] rounded-xl text-xs sm:text-sm py-2.5 px-4
                flex justify-center items-center
                font-semibold cursor-pointer
                border border-[var(--border)] bg-[var(--bg)]
                hover:bg-[var(--accent-soft)] active:scale-[0.99] transition
                text-[var(--text)]
                w-full sm:flex-1
                focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
            "
        >
            {children}
        </button>
    );
};

export default Button;
