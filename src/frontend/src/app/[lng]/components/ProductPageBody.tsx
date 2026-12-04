"use client";

import { usePathname } from "next/navigation";
import { useMemo } from "react";
import {productApi} from "@/services/productService";
import ProductInfo from "@/app/[lng]/UI/ProductInfo";
import BackgroundCarousel from "@/app/[lng]/components/BackgroundCarousel";
import FeedbackRow from "@/app/[lng]/UI/FeedbackRow";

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

    if (!data) return null; // ще завантажується

    if (!activeVariant) {
        return <ProductInfo data={data} lng={lng} />; // товар без варіантів
    }

    return (
        <div className="flex flex-col w-full">
            <div className="relative w-full h-screen overflow-hidden mt-[25%]">
                <BackgroundCarousel data={activeVariant} />
                <ProductInfo data={data} lng={lng} initialVariantId={variantId} />
            </div>

            <div className="w-full max-w-3xl mx-auto pt-12 pb-24 px-4 flex flex-col gap-4">
                {data?.feedbacks?.map((item, i) => (
                    <FeedbackRow item={item} key={i} />
                ))}
            </div>
        </div>
    );
};

export default ProductPageBody;