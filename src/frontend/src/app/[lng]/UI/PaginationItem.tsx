import { FC } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export const PaginationItem: FC<{ num: number; currentPage: number }> = ({ num, currentPage }) => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const isActive = currentPage === num;

    const handleClick = () => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("page", String(num));
        router.push(`${pathname}?${params.toString()}`);
    };

    return (
        <button
            type="button"
            aria-current={isActive ? "page" : undefined}
            className={`
                text-sm sm:text-base cursor-pointer font-semibold tabular-nums
                border rounded-xl min-h-[44px] min-w-[44px] px-3 flex justify-center items-center
                transition-all active:scale-95
                focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
                ${isActive
                    ? "bg-[var(--btn)] text-white border-[var(--btn)]"
                    : "bg-[var(--card)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--accent-soft)]"
                }
            `}
            onClick={handleClick}
        >
            {num}
        </button>
    );
};
