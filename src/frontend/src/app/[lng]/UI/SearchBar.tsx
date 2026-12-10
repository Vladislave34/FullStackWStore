'use client'

import { useState, useRef, useEffect } from "react";
import Icon from "@/app/[lng]/UI/Icon";
import { ImSearch } from "react-icons/im";
import { useAppDispatch } from "@/hooks/redux";
import { setQuery } from "@/store/reducers/searchSlice";
import { useDelay } from "@/hooks/useDelay";
import { useT } from "next-i18next/client";
import { usePathname, useRouter } from "next/navigation";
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
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [search, setSearch] = useState<string>("");
    const isFirstRender = useRef(true);
    const inputRef = useRef<HTMLInputElement>(null);
    const dispatch = useAppDispatch();
    const setParams = useSetParams();
    const { t } = useT('store_products');
    const val = useDelay(search, 600);
    const pathname = usePathname();
    const router = useRouter();
    const lng = pathname.split('/')[1] || 'uk';

    const handleOpen = () => {
        setIsOpen(prev => {
            if (!prev) setTimeout(() => inputRef.current?.focus(), 50);
            return !prev;
        });
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        dispatch(setQuery(val));
        if (!isStoreOwner && !pathname.includes('/profile')) {
            setParams({
                query: val || null,
            });
        }
    }, [val]);

    if (!isStoreOwner && !fullWidth && pathname.includes('/profile')) return null;

    if (isStoreOwner || fullWidth) {
        return (
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    if (!isStoreOwner) {
                        const trimmed = search.trim();
                        const params = new URLSearchParams();
                        params.set("page", "1");
                        if (trimmed) params.set("query", trimmed);
                        router.push(`/${lng}/products/all?${params.toString()}`);
                        onSearchSubmit?.();
                    }
                }}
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
        <div className="relative flex items-center">
            <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onBlur={() => setIsOpen(false)}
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
        </div>
    );
};

export default SearchBar;
