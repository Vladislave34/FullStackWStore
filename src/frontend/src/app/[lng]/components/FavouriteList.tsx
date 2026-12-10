'use client'

import Link from "next/link";
import { favouriteApi } from "@/services/favouriteService";
import FavouritesRow from "@/app/[lng]/UI/FavouritesRow";
import { useT } from "next-i18next/client";

const FavouriteList = ({ lng }: { lng: string }) => {
    const { data, isLoading } = favouriteApi.useGetFavouritesQuery(lng);
    const { t } = useT("profile");

    if (isLoading) {
        return (
            <div className="flex flex-col gap-3 w-full">
                {[1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className="h-24 w-full rounded-2xl bg-[var(--card)] border border-[var(--border)] animate-pulse"
                    />
                ))}
            </div>
        );
    }

    if (!data || data.length === 0) {
        return (
            <div className="w-full rounded-2xl bg-[var(--card)] border border-[var(--border)] p-8 sm:p-12 flex flex-col items-center text-center gap-3">
                <h3 className="text-lg font-semibold tracking-tight text-[var(--text)]">
                    {t("empty_favourites")}
                </h3>
                <p className="text-sm text-[var(--muted)] max-w-md">
                    {t("empty_favourites_sub")}
                </p>
                <Link
                    href={`/${lng}/products/all?page=1`}
                    style={{ background: "var(--btn)" }}
                    className="mt-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center hover:opacity-90 active:scale-95 transition"
                >
                    {t("go_shopping")}
                </Link>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-3 w-full">
            {data.map((product) => (
                <FavouritesRow product={product} lng={lng} key={product.id} />
            ))}
        </div>
    );
};

export default FavouriteList;
