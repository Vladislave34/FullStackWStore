'use client'

import { categoryApi } from "@/services/categoryService";
import Label from "@/app/[lng]/UI/Label";
import { FC } from "react";
import { usePathname, useRouter } from "next/navigation";

type CategoryListProps = {
    all: string;
}

const CategoryList: FC<CategoryListProps> = ({ all }) => {
    const pathname = usePathname();
    const locale = pathname.split('/')[1] || "uk";
    const { data, isLoading } = categoryApi.useFetchAllCategoriesQuery(locale);
    const router = useRouter();

    const handleClick = (category: string | undefined) => {
        const selectedCategory = data?.find((x) => x.name === category);
        const params = new URLSearchParams();
        params.set("page", "1");
        if (selectedCategory?.id) {
            params.set("categoryId", String(selectedCategory.id));
        }
        router.push(`/${locale}/products/all?${params.toString()}`);
    };

    const handleAllClick = () => {
        router.push(`/${locale}/products/all?page=1`);
    };

    return (
        <div className="flex flex-row items-center gap-2.5 sm:gap-3 px-4 sm:px-6 py-3">
            <Label handleClick={handleAllClick}>{all}</Label>
            {isLoading
                ? Array.from({ length: 4 }).map((_, idx) => (
                    <div
                        key={idx}
                        className="min-h-[44px] w-24 rounded-full bg-[var(--accent-soft)] animate-pulse shrink-0"
                    />
                ))
                : data?.map((category) => (
                    <Label key={category.id} handleClick={handleClick} category={category.name}>
                        {locale === "en" ? category?.name : (category?.nameUk || category?.name)}
                    </Label>
                ))
            }
        </div>
    );
};

export default CategoryList;
