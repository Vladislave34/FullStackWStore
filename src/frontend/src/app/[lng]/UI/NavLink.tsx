'use client'

import Link from "next/link";
import { ReactNode } from "react";
import { useSearchParams } from "next/navigation";

const GENDER_IDS: Record<"women" | "men", string> = {
    women: "019fd2e6-cb32-7371-8940-98b2f53640b7",
    men: "019fd2e6-cb30-7559-99b0-5b28a214566e",
};

const NavLink = ({
                     lng,
                     children,
                     choice,
                     gender,
                 }: {
    lng: string;
    children: ReactNode;
    choice: "genderId" | "hasSale";
    gender?: "women" | "men";
}) => {
    const searchParams = useSearchParams();

    const hasSale = searchParams.get("hasSale") === "true" ? true : null;
    const currentGenderId = searchParams.get("genderId");

    let href: string;
    let isActive: boolean | null;

    if (choice === "hasSale") {
        href = `/${lng}/products/all?hasSale=true&page=1`;
        isActive = hasSale;
    } else {
        const genderId = gender ? GENDER_IDS[gender] : "";
        href = `/${lng}/products/all?genderId=${genderId}&page=1`;
        isActive = currentGenderId === genderId;
    }

    return (
        <Link
            href={href}
            className={`
                hover:text-[var(--text)] hover:cursor-pointer
                transition-colors hover:border-b-2
                ${isActive ? "border-b-2 text-[var(--text)]" : ""}
            `}
        >
            {children}
        </Link>
    );
};

export default NavLink;