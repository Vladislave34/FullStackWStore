'use client'

import SideBar from "@/app/[lng]/components/SideBar";
import SideBarLabel from "@/app/[lng]/UI/SideBarLabel";
import { useAppSelector } from "@/hooks/redux";
import { ReactNode, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useT } from "next-i18next/client";

const Layout = ({ children }: { children: ReactNode }) => {
    const user = useAppSelector((state) => state.authSlice.user);
    const router = useRouter();
    const { t } = useT('profile');
    const path = usePathname();
    const currentLng = path.split('/')[1] || 'uk';

    useEffect(() => {
        if (user == null) {
            router.push(`/${currentLng}`);
        }
    }, [user, router, currentLng]);

    const isStoreOwner = Boolean(user?.roles?.includes("StoreOwner"));

    const mainTabs = [
        { key: "details", href: `/${currentLng}/profile/details`, label: t("details") },
        { key: "cart", href: `/${currentLng}/profile/cart`, label: t("cart") },
        { key: "orders", href: `/${currentLng}/profile/my-orders`, label: t("my_orders") },
        { key: "favourite", href: `/${currentLng}/profile/favourite`, label: t("favourite") },
        { key: "store", href: `/${currentLng}/profile/store`, label: t("store") },
    ];

    const detailsSubTabs = [
        { href: `/${currentLng}/profile/details`, label: t("profile_info") },
        { href: `/${currentLng}/profile/details/cards`, label: t("cards") },
        { href: `/${currentLng}/profile/details/adrresses`, label: t("address") },
    ];

    const storeSubTabs = isStoreOwner
        ? [
            { href: `/${currentLng}/profile/store/settings`, label: t("settings") },
            { href: `/${currentLng}/profile/store/products?page=1`, label: t("products") },
            { href: `/${currentLng}/profile/store/orders`, label: t("orders") },
            { href: `/${currentLng}/profile/store/statistics`, label: t("statistics") },
        ]
        : [];

    const isDetailsSection = path.startsWith(`/${currentLng}/profile/details`);
    const isStoreSection = path.startsWith(`/${currentLng}/profile/store`);

    const isTabActive = (targetHref: string, isRootGroup = false) => {
        const cleanHref = targetHref.split("?")[0];
        if (isRootGroup) {
            return path === cleanHref || path.startsWith(`${cleanHref}/`);
        }
        return path === cleanHref;
    };

    return (
        <div className="pt-[68px] md:pt-[75px] w-full">
            {/* Mobile Sticky Profile Navigation */}
            <div className="md:hidden sticky top-[68px] z-30 bg-[var(--surface)] border-b border-[var(--border)]">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar px-4 py-2.5">
                    {mainTabs.map((tab) => {
                        const active = isTabActive(
                            tab.href,
                            tab.key === "details" || tab.key === "store"
                        );
                        return (
                            <Link
                                key={tab.key}
                                href={tab.href}
                                className={`
                                    min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0
                                    flex items-center transition border
                                    ${active
                                        ? "bg-[var(--btn)] text-white border-[var(--btn)]"
                                        : "bg-[var(--tag)] text-[var(--tag-text)] border-[var(--border)]"
                                    }
                                `}
                            >
                                {tab.label}
                            </Link>
                        );
                    })}
                </div>

                {isDetailsSection && (
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar px-4 pb-2.5 pt-0.5 border-t border-[var(--border)]/60">
                        {detailsSubTabs.map((sub) => {
                            const active = isTabActive(sub.href);
                            return (
                                <Link
                                    key={sub.href}
                                    href={sub.href}
                                    className={`
                                        min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0
                                        flex items-center transition
                                        ${active
                                            ? "bg-blue-500/15 text-blue-600 dark:text-blue-400 font-semibold"
                                            : "text-[var(--muted)] hover:text-[var(--text)]"
                                        }
                                    `}
                                >
                                    {sub.label}
                                </Link>
                            );
                        })}
                    </div>
                )}

                {isStoreSection && storeSubTabs.length > 0 && (
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar px-4 pb-2.5 pt-0.5 border-t border-[var(--border)]/60">
                        {storeSubTabs.map((sub) => {
                            const active = isTabActive(sub.href);
                            return (
                                <Link
                                    key={sub.href}
                                    href={sub.href}
                                    className={`
                                        min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0
                                        flex items-center transition
                                        ${active
                                            ? "bg-blue-500/15 text-blue-600 dark:text-blue-400 font-semibold"
                                            : "text-[var(--muted)] hover:text-[var(--text)]"
                                        }
                                    `}
                                >
                                    {sub.label}
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>

            <div className="flex items-start w-full">
                <SideBar>
                    <SideBarLabel
                        href={`/${currentLng}/profile/details`}
                        subItems={[
                            { href: `/${currentLng}/profile/details/cards`, label: t("cards") },
                            { href: `/${currentLng}/profile/details/adrresses`, label: t("address") },
                        ]}
                    >
                        {t("details")}
                    </SideBarLabel>
                    <SideBarLabel href={`/${currentLng}/profile/cart`}>{t("cart")}</SideBarLabel>
                    <SideBarLabel href={`/${currentLng}/profile/my-orders`}>{t("my_orders")}</SideBarLabel>
                    <SideBarLabel href={`/${currentLng}/profile/favourite`}>{t("favourite")}</SideBarLabel>
                    {isStoreOwner ? (
                        <SideBarLabel
                            href={`/${currentLng}/profile/store`}
                            subItems={[
                                { href: `/${currentLng}/profile/store/settings`, label: t('settings') },
                                { href: `/${currentLng}/profile/store/products?page=1`, label: t('products') },
                                { href: `/${currentLng}/profile/store/orders`, label: t('orders') },
                                { href: `/${currentLng}/profile/store/statistics`, label: t('statistics') },
                            ]}
                        >
                            {t("store")}
                        </SideBarLabel>
                    ) : (
                        <SideBarLabel href={`/${currentLng}/profile/store`}>{t("store")}</SideBarLabel>
                    )}
                </SideBar>

                <div className="flex-1 min-w-0 w-full">{children}</div>
            </div>
        </div>
    );
};

export default Layout;
