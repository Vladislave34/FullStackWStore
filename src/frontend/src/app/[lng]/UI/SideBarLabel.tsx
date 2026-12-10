import React, { FC, ReactNode, useEffect, useState } from 'react';
import Link from "next/link";
import { usePathname } from "next/navigation";

type SubMenuItem = {
    href: string;
    label: string;
}

type NavBarLabelProps = {
    handleClick?: () => void;
    children: ReactNode;
    href: string;
    subItems?: SubMenuItem[];
}

const SideBarLabel: FC<NavBarLabelProps> = ({ href, children, subItems }) => {
    const path = usePathname();
    const hasSubItems = Boolean(subItems && subItems.length > 0);
    const isSectionActive = path === href || path.startsWith(`${href}/`);
    const [open, setOpen] = useState(isSectionActive);

    useEffect(() => {
        if (isSectionActive) setOpen(true);
    }, [isSectionActive]);

    const baseClass = `
        min-h-[44px] bg-[var(--tag)] border border-[var(--border)] text-[var(--tag-text)]
        rounded-xl text-sm px-3.5 py-2
        flex items-center whitespace-nowrap
        font-semibold cursor-pointer w-full
        transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
    `;

    const activeClass = "!bg-blue-500/10 !border-blue-500/30 !text-blue-600 dark:!text-blue-400 shadow-xs";

    const isActive = (targetHref: string, currentPath: string) => {
        const cleanHref = targetHref.split("?")[0];
        return currentPath === cleanHref;
    };

    if (hasSubItems && subItems) {
        return (
            <div className="w-full flex flex-col gap-1.5">
                <div
                    className={`${baseClass} justify-between !p-0 overflow-hidden ${
                        isSectionActive ? activeClass : ""
                    }`}
                >
                    <Link
                        href={href}
                        className="flex-1 px-3.5 py-2.5 min-h-[44px] flex items-center truncate"
                    >
                        {children}
                    </Link>
                    <button
                        type="button"
                        aria-label="Toggle submenu"
                        aria-expanded={open}
                        onClick={() => setOpen((prev) => !prev)}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center border-l border-[var(--border)] hover:bg-black/5 dark:hover:bg-white/5 transition cursor-pointer"
                    >
                        <span className={`text-xs transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
                            ▼
                        </span>
                    </button>
                </div>

                {open && (
                    <div className="flex flex-col gap-1 pl-3">
                        {subItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`${baseClass} justify-start text-xs hover:bg-[var(--accent-soft)] ${
                                    isActive(item.href, path) ? activeClass : ""
                                }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <Link
            href={href}
            className={`${baseClass} hover:bg-[var(--accent-soft)] ${path === href ? activeClass : ""}`}
        >
            {children}
        </Link>
    );
};

export default SideBarLabel;
