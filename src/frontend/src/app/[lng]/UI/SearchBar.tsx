'use client'

import { useState, useRef, useEffect } from "react";
import Icon from "@/app/[lng]/UI/Icon";
import { ImSearch } from "react-icons/im";
import { useAppDispatch } from "@/hooks/redux";
import { setQuery } from "@/store/reducers/searchSlice";
import { useDelay } from "@/hooks/useDelay";
import { useT } from "next-i18next/client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useSetParams } from "../../../../util/setParams";

const SearchBar = ({
    isStoreOwner,
    fullWidth = false,
    onSearchSubmit,
}: {
    isStoreOwner?: boolean;
    fullWidth?: boolean;
    onSearchSubmit?: () => void;
}) => {
    const pathname = usePathname();
    const router = useRouter();
    const searchParams = useSearchParams();
    const setParams = useSetParams();
    const dispatch = useAppDispatch();
    const { t } = useT('store_products');

    const lng = pathname.split('/')[1] || 'uk';
    const isCatalogPage = pathname === `/${lng}/products/all`;
    const urlQuery = !isStoreOwner ? (searchParams.get("query") ?? "") : "";

    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [search, setSearch] = useState<string>(urlQuery);
    const isFirstRender = useRef(true);
    const inputRef = useRef<HTMLInputElement>(null);
    const val = useDelay(search, 600);

    // Sync input with URL query when navigating or resetting filters
    useEffect(() => {
        if (!isStoreOwner) {
            setSearch(urlQuery);
        }
    }, [urlQuery, isStoreOwner]);

    // Store owner search uses Redux + resets pagination to page 1
    useEffect(() => {
        if (!isStoreOwner) return;
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const trimmed = val.trim();
        dispatch(setQuery(trimmed));
        const currentPage = searchParams.get("page");
        if (currentPage && currentPage !== "1") {
            setParams({ page: "1" });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [val, isStoreOwner, dispatch]);

    // Clear store search query when leaving store products page
    useEffect(() => {
        if (!isStoreOwner) return;
        return () => {
            dispatch(setQuery(""));
        };
    }, [isStoreOwner, dispatch]);

    // Desktop catalog live search (debounced)
    useEffect(() => {
        if (isStoreOwner || fullWidth) return;
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        if (pathname.includes('/profile')) return;

        const trimmed = val.trim();
        if (trimmed === urlQuery.trim()) return;

        if (isCatalogPage) {
            setParams({ query: trimmed || null });
        } else if (trimmed) {
            const params = new URLSearchParams();
            params.set("page", "1");
            params.set("query", trimmed);
            router.push(`/${lng}/products/all?${params.toString()}`);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [val]);

    const handleOpen = () => {
        setIsOpen(prev => {
            if (!prev) setTimeout(() => inputRef.current?.focus(), 50);
            return !prev;
        });
    };

    const handleCatalogSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isStoreOwner) return;

        const trimmed = search.trim();
        if (isCatalogPage) {
            setParams({ query: trimmed || null });
        } else {
            const params = new URLSearchParams();
            params.set("page", "1");
            if (trimmed) params.set("query", trimmed);
            router.push(`/${lng}/products/all?${params.toString()}`);
        }
        onSearchSubmit?.();
    };

    if (!isStoreOwner && !fullWidth && pathname.includes('/profile')) return null;

    if (isStoreOwner || fullWidth) {
        return (
            <form
                onSubmit={handleCatalogSubmit}
                className={fullWidth ? "w-full relative" : "w-full sm:w-auto"}
            >
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t('search')}
                    style={{
                        background: "var(--bg)",
                        color: "var(--text)",
                        borderColor: "var(--border)",
                    }}
                    className={`
                        min-h-[44px] py-2.5 rounded-xl border text-sm
                        transition-colors duration-200
                        focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
                        ${fullWidth ? "w-full pl-10 pr-4" : "w-full sm:w-44 lg:w-56 px-3.5"}
                    `}
                />
                {fullWidth && (
                    <ImSearch
                        size={16}
                        color="var(--accent-mid)"
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    />
                )}
            </form>
        );
    }

    return (
        <form onSubmit={handleCatalogSubmit} className="relative flex items-center">
            <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onBlur={() => {
                    if (!search.trim()) setIsOpen(false);
                }}
                placeholder={t('search')}
                style={{
                    background: "var(--surface)",
                    color: "var(--text)",
                    borderColor: "var(--border)",
                }}
                className={`
                    absolute right-12
                    transition-all duration-300
                    min-h-[42px] py-2 rounded-xl border text-sm
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
                    ${isOpen
                        ? "w-40 sm:w-48 lg:w-56 opacity-100 px-3 pointer-events-auto shadow-sm"
                        : "w-0 opacity-0 px-0 border-0 pointer-events-none"
                    }
                `}
            />

            <button
                type="button"
                aria-label={t('search')}
                onMouseDown={(e) => {
                    e.preventDefault();
                    handleOpen();
                }}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
            >
                <Icon isOpen={isOpen} height={44} width={44}>
                    <ImSearch size={19} color="var(--accent-mid)" />
                </Icon>
            </button>
        </form>
    );
};

export default SearchBar;
