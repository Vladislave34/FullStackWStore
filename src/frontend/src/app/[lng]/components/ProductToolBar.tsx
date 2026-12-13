"use client";

import { useEffect, useState } from "react";
import SearchBar from "@/app/[lng]/UI/SearchBar";
import CustomSelect from "@/app/[lng]/UI/SelectButton";
import Modal from "@/app/[lng]/UI/Modal";
import CreateProductForm from "@/app/[lng]/UI/forms/CreateProductForm";
import { categoryApi } from "@/services/categoryService";
import { useAppDispatch } from "@/hooks/redux";
import { clearData, setCategoryForSearch } from "@/store/reducers/searchSlice";
import { useT } from "next-i18next/client";
import { useSearchParams } from "next/navigation";
import { useSetParams } from "../../../../util/setParams";

export default function ProductsToolbar({ lng }: { lng: string }) {
    const dispatch = useAppDispatch();
    const searchParams = useSearchParams();
    const setParams = useSetParams();
    const [category, setCategory] = useState<string | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const { data } = categoryApi.useFetchAllCategoriesQuery(lng);
    const { t } = useT('store_products');
    const categories = data?.map((c) => c.name) ?? [];

    const handleCategoryChange = (val: string | null) => {
        setCategory(val);
        const currentPage = searchParams.get("page");
        if (currentPage && currentPage !== "1") {
            setParams({ page: "1" });
        }
    };

    useEffect(() => {
        dispatch(setCategoryForSearch(data?.find((x) => x.name === category)));
    }, [category, data, dispatch]);

    useEffect(() => {
        return () => {
            dispatch(clearData());
        };
    }, [dispatch]);

    return (
        <>
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 w-full lg:w-auto">
                <SearchBar isStoreOwner={true} />

                <div className="w-full sm:w-48">
                    <CustomSelect
                        label={t('select')}
                        name="category"
                        options={categories}
                        value={category}
                        onChange={handleCategoryChange}
                    />
                </div>

                <button
                    type="button"
                    onClick={() => setIsAddModalOpen(true)}
                    style={{ background: "var(--btn)" }}
                    className="
                        min-h-[44px] px-4
                        text-white text-sm font-semibold
                        rounded-xl hover:opacity-90 active:scale-[0.99] transition
                        flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer
                        focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
                    "
                >
                    + {t('add_product')}
                </button>
            </div>

            {isAddModalOpen && (
                <Modal isOpen={isAddModalOpen} closeModal={() => setIsAddModalOpen(false)}>
                    <CreateProductForm lng={lng} closeModal={() => setIsAddModalOpen(false)} />
                </Modal>
            )}
        </>
    );
}
