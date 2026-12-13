'use client'

import CustomSelect from "@/app/[lng]/UI/SelectButton";
import { categoryApi } from "@/services/categoryService";
import React, { useMemo, useState } from "react";
import { useSetParams } from "../../../../util/setParams";
import { genderApi } from "@/services/genderService";
import { colorApi } from "@/services/colorService";
import { sizeApi } from "@/services/sizeService";
import { FaFilter } from "react-icons/fa";
import CustomCheckbox from "@/app/[lng]/UI/CustomCheckbox";
import { useT } from "next-i18next/client";
import { useSearchParams } from "next/navigation";

const FilterBar = ({ lng }: { lng: string }) => {
    const { t } = useT('filter');
    const searchParams = useSearchParams();
    const setParams = useSetParams();
    const [isOpen, setIsOpen] = useState(false);

    const { data: cats } = categoryApi.useFetchAllCategoriesQuery(lng);
    const { data: genders } = genderApi.useGetAllGendersQuery(lng);
    const { data: colors } = colorApi.useGetColorsQuery(lng);
    const { data: sizes } = sizeApi.useGetSizesQuery();

    const categoryId = searchParams.get("categoryId");
    const genderId = searchParams.get("genderId");
    const colorId = searchParams.get("colorId");
    const sizeId = searchParams.get("sizeId");
    const hasSale = searchParams.get("hasSale") === "true";
    const query = searchParams.get("query");

    const selectedCategoryName = useMemo(
        () => cats?.find((c) => String(c.id) === categoryId)?.name ?? null,
        [cats, categoryId]
    );
    const selectedGenderName = useMemo(
        () => genders?.find((g) => String(g.id) === genderId)?.name ?? null,
        [genders, genderId]
    );
    const selectedColorName = useMemo(
        () => colors?.find((c) => String(c.id) === colorId)?.name ?? null,
        [colors, colorId]
    );
    const selectedSizeName = useMemo(
        () => sizes?.find((s) => String(s.id) === sizeId)?.name ?? null,
        [sizes, sizeId]
    );

    const activeCount = [categoryId, genderId, colorId, sizeId, hasSale ? "sale" : null, query].filter(Boolean).length;

    const categories = cats?.map((c) => c.name) ?? [];
    const gendersList = genders?.map((g) => g.name) ?? [];
    const colorsList = colors?.map((c) => c.name) ?? [];
    const sizesList = sizes?.map((s) => s.name) ?? [];

    const handleCategoryChange = (val: string | null) => {
        const found = cats?.find((x) => x.name === val);
        setParams({ categoryId: found?.id ?? null });
    };

    const handleGenderChange = (val: string | null) => {
        const found = genders?.find((x) => x.name === val);
        setParams({ genderId: found?.id ?? null });
    };

    const handleColorChange = (val: string | null) => {
        const found = colors?.find((x) => x.name === val);
        setParams({ colorId: found?.id ?? null });
    };

    const handleSizeChange = (val: string | null) => {
        const found = sizes?.find((x) => x.name === val);
        setParams({ sizeId: found?.id ?? null });
    };

    const handleSaleChange = (checked: boolean) => {
        setParams({ hasSale: checked ? "true" : null });
    };

    const handleResetAll = () => {
        setParams({
            categoryId: null,
            genderId: null,
            colorId: null,
            sizeId: null,
            hasSale: null,
            query: null,
        });
    };

    return (
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-2 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-[var(--text)] text-2xl sm:text-3xl font-semibold tracking-tight">
                    {t('products')}
                </h1>

                <div className="flex items-center gap-2">
                    {activeCount > 0 && (
                        <button
                            type="button"
                            onClick={handleResetAll}
                            className="min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-medium text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--accent-soft)] active:scale-95 transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
                        >
                            {t('reset')}
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => setIsOpen((p) => !p)}
                        aria-expanded={isOpen}
                        className={`
                            min-h-[44px] px-4 rounded-xl border text-sm font-medium
                            flex items-center gap-2 transition cursor-pointer
                            active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
                            ${isOpen || activeCount > 0
                                ? "bg-[var(--btn)] text-white border-[var(--btn)]"
                                : "bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--accent-soft)]"
                            }
                        `}
                    >
                        <FaFilter size={13} />
                        <span>{t('filters')}</span>
                        {activeCount > 0 && (
                            <span className="px-1.5 py-0.5 text-xs rounded-full bg-white/20 tabular-nums">
                                {activeCount}
                            </span>
                        )}
                    </button>
                </div>
            </div>

            {isOpen && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
                    <CustomSelect
                        label={t('category')}
                        name="category"
                        options={categories}
                        value={selectedCategoryName}
                        onChange={handleCategoryChange}
                    />
                    <CustomSelect
                        label={t('gender')}
                        name="gender"
                        options={gendersList}
                        value={selectedGenderName}
                        onChange={handleGenderChange}
                    />
                    <CustomSelect
                        label={t('color')}
                        name="color"
                        options={colorsList}
                        value={selectedColorName}
                        onChange={handleColorChange}
                    />
                    <CustomSelect
                        label={t('size')}
                        name="size"
                        options={sizesList}
                        value={selectedSizeName}
                        onChange={handleSizeChange}
                    />
                    <div className="min-h-[44px] px-3 rounded-lg bg-[var(--card)] border border-[var(--border)] flex items-center">
                        <CustomCheckbox
                            id="sale-filter"
                            name="bordered-checkbox"
                            value="true"
                            label={t('sale')}
                            checked={hasSale}
                            onChange={handleSaleChange}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default FilterBar;
