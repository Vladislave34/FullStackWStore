'use client'

import React from 'react';
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "next-i18next/client";
import CreateStoreArea from "@/app/[lng]/UI/CreateStoreArea";
import { useAppSelector } from "@/hooks/redux";

const Store = () => {
    const user = useAppSelector((state) => state.authSlice.user);
    const pathname = usePathname();
    const lng = pathname.split('/')[1] || 'uk';
    const { t } = useT('profile');

    const isOwner = Boolean(user?.roles?.includes("StoreOwner"));

    return (
        <div className="p-4 sm:p-6 lg:p-8 flex justify-center items-start min-h-[calc(100vh-75px)] w-full">
            {isOwner ? (
                <div className="w-full max-w-3xl bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 flex flex-col gap-6">
                    <div className="flex flex-col gap-1.5">
                        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text)]">
                            {t("store_welcome_title")}
                        </h1>
                        <p className="text-sm text-[var(--muted)]">
                            {t("store_welcome_sub")}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Link
                            href={`/${lng}/profile/store/products?page=1`}
                            className="min-h-[56px] p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] hover:bg-[var(--accent-soft)] transition flex items-center justify-between font-medium text-[var(--text)]"
                        >
                            <span>{t("products")}</span>
                            <span className="text-[var(--muted)]">→</span>
                        </Link>
                        <Link
                            href={`/${lng}/profile/store/orders`}
                            className="min-h-[56px] p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] hover:bg-[var(--accent-soft)] transition flex items-center justify-between font-medium text-[var(--text)]"
                        >
                            <span>{t("orders")}</span>
                            <span className="text-[var(--muted)]">→</span>
                        </Link>
                        <Link
                            href={`/${lng}/profile/store/statistics`}
                            className="min-h-[56px] p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] hover:bg-[var(--accent-soft)] transition flex items-center justify-between font-medium text-[var(--text)]"
                        >
                            <span>{t("statistics")}</span>
                            <span className="text-[var(--muted)]">→</span>
                        </Link>
                        <Link
                            href={`/${lng}/profile/store/settings`}
                            className="min-h-[56px] p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] hover:bg-[var(--accent-soft)] transition flex items-center justify-between font-medium text-[var(--text)]"
                        >
                            <span>{t("settings")}</span>
                            <span className="text-[var(--muted)]">→</span>
                        </Link>
                    </div>
                </div>
            ) : (
                <CreateStoreArea />
            )}
        </div>
    );
};

export default Store;
