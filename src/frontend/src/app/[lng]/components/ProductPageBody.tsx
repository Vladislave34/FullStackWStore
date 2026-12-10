"use client";

import { usePathname } from "next/navigation";
import { useMemo } from "react";
import { productApi } from "@/services/productService";
import ProductInfo from "@/app/[lng]/UI/ProductInfo";
import BackgroundCarousel from "@/app/[lng]/components/BackgroundCarousel";
import FeedbackSection from "@/app/[lng]/components/FeedbackSection";

const ProductPageBody = ({ lng }: { lng: string }) => {
    const pathname = usePathname();
    const paths = pathname.split("/");

    const id = paths[paths.length - 3];
    const variantId = paths[paths.length - 1];

    const { data, isLoading } = productApi.useGetProductByIdQuery({ id, lng });

    const activeVariant = useMemo(() => {
        if (!data?.variants?.length) return undefined;
        return (
            data.variants.find((v) => v.id === variantId) ?? data.variants[0]
        );
    }, [data, variantId]);

    if (isLoading) {
        return (
            <div className="flex flex-col w-full pt-[68px] md:pt-[75px]">
                <div className="w-full h-[50vh] md:h-[calc(100vh-75px)] bg-[var(--accent-soft)] animate-pulse" />
                <div className="px-4 -mt-6 md:hidden">
                    <div className="w-full h-72 rounded-2xl bg-[var(--card)] border border-[var(--border)] animate-pulse" />
                </div>
            </div>
        );
    }

    if (!data) return null;

    if (!activeVariant) {
        return (
            <div className="flex flex-col w-full pt-[68px] md:pt-[75px]">
                <div className="relative w-full px-4 py-8 md:min-h-[60vh]">
                    <ProductInfo data={data} lng={lng} />
                </div>
                <FeedbackSection
                    productId={data.id}
                    lng={lng}
                    initialFeedbacks={data.feedbacks}
                />
            </div>
        );
    }

    return (
        <div className="flex flex-col w-full pt-[68px] md:pt-[75px]">
            {/* Hero area: stacked on mobile, overlay on md+ */}
            <div className="relative w-full md:h-[calc(100vh-75px)] flex flex-col">
                <div className="relative w-full h-[52vh] min-h-[320px] max-h-[480px] md:h-full md:max-h-none overflow-hidden">
                    <BackgroundCarousel data={activeVariant} />
                </div>

                <div className="w-full px-4 -mt-6 relative z-20 md:px-0 md:mt-0 md:w-auto md:static">
                    <ProductInfo data={data} lng={lng} initialVariantId={variantId} />
                </div>
            </div>

            <FeedbackSection
                productId={data.id}
                lng={lng}
                initialFeedbacks={data.feedbacks}
            />
        </div>
    );
};

export default ProductPageBody;
