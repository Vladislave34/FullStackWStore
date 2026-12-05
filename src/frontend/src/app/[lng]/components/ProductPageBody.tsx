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

    const { data } = productApi.useGetProductByIdQuery({ id, lng });

    const activeVariant = useMemo(() => {
        if (!data?.variants?.length) return undefined;
        return (
            data.variants.find((v) => v.id === variantId) ?? data.variants[0]
        );
    }, [data, variantId]);

    if (!data) return null;

    if (!activeVariant) {
        return (
            <div className="flex flex-col w-full pt-[75px]">
                <div className="relative w-full min-h-[60vh]">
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
        <div className="flex flex-col w-full">
            <div className="relative w-full h-[calc(100vh-75px)] mt-[75px] overflow-hidden">
                <BackgroundCarousel data={activeVariant} />
                <ProductInfo data={data} lng={lng} initialVariantId={variantId} />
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