import SecHead from "@/app/[lng]/components/SecHead";
import ProductsGrid from "@/app/[lng]/components/ProductsGrid";
import { getT } from "next-i18next/server";

const Section = async ({ lng, hasHeader }: { lng: string; hasHeader: boolean }) => {
    const { t } = await getT('sec_head', { lng });
    return (
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
            {hasHeader && (
                <div className="mb-4 sm:mb-6">
                    <SecHead
                        title={t('title')}
                        seeAll={t('subtitle')}
                        lng={lng}
                    />
                </div>
            )}
            <ProductsGrid lng={lng} />
        </section>
    );
};

export default Section;
