'use client'

const TitleButton = ({ func, title }: { func: () => void; title: string }) => {
    return (
        <button
            type="button"
            onClick={func}
            style={{ background: "var(--btn)" }}
            className="
                min-h-[44px] px-4
                text-white text-sm font-semibold
                rounded-xl hover:opacity-90 active:scale-95 transition
                flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer
                focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
            "
        >
            {title}
        </button>
    );
};

export default TitleButton;
