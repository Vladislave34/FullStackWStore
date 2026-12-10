import { FC, type ReactNode } from "react";

interface NavBarProps {
    children: ReactNode;
}

const SideBar: FC<NavBarProps> = ({ children }) => {
    return (
        <aside
            className="
                hidden md:flex flex-col items-stretch
                bg-[var(--surface)] gap-2 border-r
                border-[var(--border)] p-4
                w-56 lg:w-64 shrink-0
                sticky top-[75px] min-h-[calc(100vh-75px)] self-start
            "
        >
            {children}
        </aside>
    );
};

export default SideBar;
