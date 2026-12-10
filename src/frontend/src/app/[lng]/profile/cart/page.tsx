import CartItemList from "@/app/[lng]/components/CartItemList";
import OrderButton from "@/app/[lng]/UI/OrderButton";
import { getT } from "next-i18next/server";
import { Metadata } from "next";

type PageProps = { params: Promise<{ lng: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { lng } = await params;
    const { t } = await getT('profile', { lng });
    return { title: t('cart') };
}

const Page = async ({ params }: { params: Promise<{ lng: string }> }) => {
    const { lng } = await params;
    const { t } = await getT("profile", { lng });
    return (
        <div className="min-h-[calc(100vh-75px)] flex flex-col p-4 sm:p-6 lg:p-8 w-full">
            <div className="flex flex-wrap gap-3 py-2 mb-6 justify-between items-center shrink-0">
                <h1 className="text-[var(--text)] text-2xl sm:text-3xl font-semibold tracking-tight">
                    {t('cart')}
                </h1>
                <OrderButton />
            </div>
            <CartItemList lng={lng} />
        </div>
    );
};

export default Page;
