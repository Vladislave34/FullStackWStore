"use client"
import { FC } from "react";
import Link from "next/link";

type SecHeadProps = {
    title: string;
    seeAll: string;
    lng: string;
}

const SecHead: FC<SecHeadProps> = ({ title, seeAll, lng }) => {
    return (
        <div
            style={{ color: "var(--text)" }}
            className="flex flex-wrap justify-between items-center gap-2"
        >
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight">
                {title}
            </h2>
            <Link
                href={`/${lng}/products/all?page=1`}
                className="min-h-[44px] flex items-center gap-1.5 text-sm font-medium text-[var(--muted)] hover:text-[var(--text)] active:opacity-80 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)] rounded-lg px-2 -mr-2"
            >
                <span>{seeAll}</span>
                <span>→</span>
            </Link>
        </div>
    );
};

export default SecHead;
