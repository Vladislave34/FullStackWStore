'use client'

import Link from "next/link";
import { ReactNode, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { genderApi } from "@/services/genderService";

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
    const { data: genders } = genderApi.useGetAllGendersQuery("en", {
        skip: choice !== "genderId",
    });

    const hasSale = searchParams.get("hasSale") === "true" ? true : null;
    const currentGenderId = searchParams.get("genderId");

    const resolvedGenderId = useMemo(() => {
        if (choice !== "genderId" || !gender || !genders) return "";
        const found = genders.find((g) => g.name.toLowerCase() === gender.toLowerCase());
        return found?.id ? String(found.id) : "";
    }, [choice, gender, genders]);

    let href: string;
    let isActive: boolean | null;

    if (choice === "hasSale") {
        href = `/${lng}/products/all?hasSale=true&page=1`;
        isActive = hasSale;
    } else {
        href = resolvedGenderId
            ? `/${lng}/products/all?genderId=${resolvedGenderId}&page=1`
            : `/${lng}/products/all?page=1`;
        isActive = Boolean(resolvedGenderId) && currentGenderId === resolvedGenderId;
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
