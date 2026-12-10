import { FC, ReactNode } from "react";

type ButtonProps = {
    handleClick?: () => void;
    children: ReactNode;
}

const ButtonAction: FC<ButtonProps> = ({ handleClick, children }) => {
    return (
        <button
            type="button"
            style={{ background: "var(--btn)" }}
            className="
                min-h-[44px] rounded-xl text-xs sm:text-sm py-2.5 px-4
                flex justify-center items-center
                font-semibold cursor-pointer
                hover:opacity-90 active:scale-[0.99] transition
                w-full sm:flex-1 text-white
                focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
            "
            onClick={handleClick}
        >
            {children}
        </button>
    );
};

export default ButtonAction;
