import "../globals.css";
import { ReactNode } from "react";
import Header from "@/app/[lng]/components/Header";
import Provider from "@/providers/provider";
import type { Metadata } from "next";
import Footer from "@/app/[lng]/components/Footer";
import { initServerI18next, getT, getResources, generateI18nStaticParams } from 'next-i18next/server'
import { I18nProvider } from 'next-i18next/client'
import i18nConfig from "../../../i18n.config";
import { headers } from "next/headers";

export const metadata: Metadata = {
    title: "WStore",
    description: "Магазин одягу",
}

initServerI18next(i18nConfig)

export async function generateStaticParams() {
    return generateI18nStaticParams()
}

export default async function LngLayout({
    children,
    params,
}: {
    children: ReactNode;
    params: Promise<{ lng: string }>;
}) {
    const { lng } = await params
    const { i18n } = await getT();
    await headers();

    if (process.env.NODE_ENV === 'development') {
        await i18n.reloadResources(i18nConfig.supportedLngs, i18nConfig.ns)
    }

    const resources = getResources(i18n)
    return (
        <I18nProvider fallbackLng={i18nConfig.fallbackLng} language={lng} resources={resources}>
            <Provider>
                <Header params={params} />
                <main className="w-full min-h-[calc(100vh-75px)] overflow-x-clip">
                    {children}
                </main>
                <Footer lng={lng} />
            </Provider>
        </I18nProvider>
    );
}
