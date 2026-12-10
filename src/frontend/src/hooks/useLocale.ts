"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";

export function useLocale() {
    const router = useRouter();
    const pathname = usePathname();
    const [isPending, startTransition] = useTransition();
    const locale = pathname.split("/")[1] || "uk";

    const toggleLocale = () => {
        const newLocale = locale === "uk" ? "en" : "uk";
        document.cookie = `locale=${newLocale}; path=/; max-age=${60 * 60 * 24 * 365}`;
        startTransition(() => router.refresh());
    };

    return { locale, toggleLocale, isPending };
}
