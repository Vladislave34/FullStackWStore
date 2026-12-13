'use client'

import { productApi } from "@/services/productService";
import { useRouter, useSearchParams } from "next/navigation";
import ProductCard from "@/app/[lng]/UI/ProductCard";
import Pagination from "@/app/[lng]/components/Pagination";
import { createPages } from "../../../../util/pageCreator";
import { useT } from "next-i18next/client";

const ProductsGrid = ({ lng }: { lng: string }) => {
    const nums: number[] = [];
    const router = useRouter();
    const { t } = useT('filter');

    const searchParams = useSearchParams();
    const currentPage = Math.max(1, Number(searchParams.get("page")) || 1);
    const hasSale = searchParams.get("hasSale") === "true" ? true : null;
    const query = searchParams.get("query");
    const genderId = searchParams.get("genderId");
    const categoryId = searchParams.get("categoryId");
    const colorId = searchParams.get("colorId");
    const sizeId = searchParams.get("sizeId");

    const { data, isLoading } = productApi.useGetProductsByParamsQuery({
        categoryId,
        genderId,
        colorId,
        sizeId,
        query,
        hasSale,
        pageNumber: currentPage,
        pageSize: 8,
        locale: lng,
    });

    if (data && data.totalPages > 1) {
        createPages(nums, data.totalPages, currentPage);
    }

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 w-full">
                {Array.from({ length: 8 }).map((_, idx) => (
                    <div
                        key={idx}
                        style={{ background: "var(--card)" }}
                        className="rounded-2xl border border-[var(--border)] overflow-hidden flex flex-col animate-pulse"
                    >
                        <div className="w-full aspect-[4/5] sm:h-64 bg-[var(--accent-soft)]" />
                        <div className="p-4 flex flex-col gap-2.5">
                            <div className="h-4 w-3/4 rounded bg-[var(--accent-soft)]" />
                            <div className="h-3.5 w-1/2 rounded bg-[var(--accent-soft)]" />
                            <div className="h-5 w-1/3 rounded bg-[var(--accent-soft)] mt-1" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    const products = (data?.data ?? []).filter((p) => p.variants && p.variants.length > 0);

    if (products.length === 0) {
        return (
            <div className="w-full rounded-2xl bg-[var(--card)] border border-[var(--border)] p-8 sm:p-12 flex flex-col items-center justify-center text-center gap-3">
                <h3 className="text-lg font-semibold tracking-tight text-[var(--text)]">
                    {t('empty_title')}
                </h3>
                <p className="text-sm text-[var(--muted)] max-w-md">
                    {t('empty_subtitle')}
                </p>
                <button
                    type="button"
                    onClick={() => router.push(`/${lng}/products/all?page=1`)}
                    style={{ background: "var(--btn)" }}
                    className="mt-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 active:scale-95 transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
                >
                    {t('view_all')}
                </button>
            </div>
        );
    }

    return (
        <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 w-full">
                {products.map((product) => (
                    <ProductCard key={product.id} product={product} lng={lng} />
                ))}
            </div>

            {nums.length > 0 && (
                <div className="flex justify-center mt-6">
                    <Pagination currentPage={currentPage} nums={nums} />
                </div>
            )}
        </>
    );
};

export default ProductsGrid;
