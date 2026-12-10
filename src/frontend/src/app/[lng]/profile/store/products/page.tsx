import ProductList from "@/app/[lng]/components/ProductList";
import ProductsToolbar from "@/app/[lng]/components/ProductToolBar";
import { getT } from "next-i18next/server";
import CountBadge from "@/app/[lng]/UI/CountBadge";

interface PageProps {
    params: Promise<{ lng: string }>;
}

const Page = async ({ params }: PageProps) => {
    const { lng } = await params;
    const { t } = await getT('store_products', { lng });

    return (
        <div className="p-4 sm:p-6 lg:p-8 flex flex-col gap-6 min-h-[calc(100vh-75px)] w-full">
            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
                <div className="flex flex-col gap-1">
                    <h1 className="text-[var(--text)] text-2xl sm:text-3xl font-semibold tracking-tight">
                        {t('title')}
                    </h1>
                    <p className="text-[var(--muted)] text-sm sm:text-base tabular-nums">
                        <CountBadge /> {t('subtitle')}
                    </p>
                </div>
                <ProductsToolbar lng={lng} />
            </div>

            <ProductList locale={lng} />
        </div>
    );
};

export default Page;
