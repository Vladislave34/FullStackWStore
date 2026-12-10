import FavouriteList from "@/app/[lng]/components/FavouriteList";
import React from "react";
import { getT } from "next-i18next/server";
import { Metadata } from "next";

type PageProps = { params: Promise<{ lng: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { lng } = await params;
    const { t } = await getT('pages', { lng });
    return { title: t('favourite') };
}

const Favourite = async ({ params }: { params: Promise<{ lng: string }> }) => {
    const { lng } = await params;
    const { t } = await getT('profile', { lng });
    return (
        <div className="p-4 sm:p-6 lg:p-8 min-h-[calc(100vh-75px)] w-full">
            <div className="flex flex-wrap gap-3 py-2 mb-6 justify-between items-center">
                <h1 className="text-[var(--text)] text-2xl sm:text-3xl font-semibold tracking-tight">
                    {t("favourite")}
                </h1>
            </div>
            <FavouriteList lng={lng} />
        </div>
    );
};

export default Favourite;
