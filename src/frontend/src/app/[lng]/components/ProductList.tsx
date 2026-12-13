'use client'

import ProductCardForStore from "@/app/[lng]/UI/ProductCardForStore";
import { productApi } from "@/services/productService";
import { useEffect } from "react";
import Pagination from "@/app/[lng]/components/Pagination";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { useSearchParams } from "next/navigation";
import { createPages } from "../../../../util/pageCreator";
import { storeApi } from "@/services/storeService";
import { setCountForStore } from "@/store/reducers/productSlice";
import { useT } from "next-i18next/client";

const ProductList = ({ locale }: { locale: string }) => {
    const { data: store, isLoading: storeLoading } = storeApi.useGetStoreQuery();
    const dispatch = useAppDispatch();
    const category = useAppSelector((x) => x.searchSlice.category);
    const query = useAppSelector((x) => x.searchSlice.query);
    const searchParams = useSearchParams();
    const currentPage = Math.max(1, Number(searchParams.get("page")) || 1);
    const { t } = useT("profile");

    const { data, isLoading } = productApi.useGetProductsByStoreIdQuery(
        {
            pageNumber: currentPage,
            pageSize: 8,
            locale,
            storeId: store?.id ?? "",
            categoryId: category?.id,
            query,
        },
        { skip: !store?.id }
    );

    useEffect(() => {
        if (data) {
            dispatch(setCountForStore(data.totalCount));
        }
    }, [data, dispatch]);

    if (storeLoading || isLoading) {
        return (
            <div className="flex flex-col gap-3 w-full">
                {[1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className="h-20 w-full rounded-2xl bg-[var(--card)] border border-[var(--border)] animate-pulse"
                    />
                ))}
            </div>
        );
    }

    if (!data || data.data.length === 0) {
        return (
            <div className="w-full rounded-2xl bg-[var(--card)] border border-[var(--border)] p-8 sm:p-12 text-center">
                <p className="text-base font-medium text-[var(--muted)]">
                    {t("empty_store_products")}
                </p>
            </div>
        );
    }

    const nums: number[] = [];
    if (data.totalPages > 1) {
        createPages(nums, data.totalPages, currentPage);
    }

    return (
        <>
            <div className="flex flex-col gap-3 w-full">
                {data.data.map((product) => (
                    <ProductCardForStore key={product.id} product={product} lng={locale} />
                ))}
            </div>
            {nums.length > 0 && <Pagination nums={nums} currentPage={currentPage} />}
        </>
    );
};

export default ProductList;
