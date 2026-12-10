'use client'

import Link from "next/link";
import IProductModel from "@/models/product/IProductModel";
import ScaleImage from "@/app/[lng]/UI/ScaleImage";
import LikeLabel from "@/app/[lng]/UI/LikeLabel";

const FavouritesRow = ({ product, lng }: { product: IProductModel; lng: string }) => {
    if (!product.variants || product.variants.length === 0) return null;
    const mainVariant = product.variants[0];
    const displayName = lng === "en" ? product.name : (product.nameUk || product.name);
    const displayGender = lng === "en" ? product.gender : product.genderUk;
    const discountedPrice = Math.round(
        mainVariant.price - mainVariant.price * (mainVariant.sale / 100)
    );

    return (
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--card)] rounded-2xl border border-[var(--border)] p-4 sm:p-5 w-full">
            <div className="flex items-center gap-3.5 min-w-0 flex-1 pr-12 sm:pr-0">
                {mainVariant.images?.[0] && (
                    <ScaleImage image={mainVariant.images[0]} alt={displayName} />
                )}

                <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <Link
                        href={`/${lng}/products/${product.id}/productVariants/${mainVariant.id}`}
                        className="text-sm sm:text-base font-semibold text-[var(--text)] hover:underline truncate"
                    >
                        {displayName}
                    </Link>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="px-2 py-0.5 rounded-md bg-[var(--tag)] text-[var(--tag-text)]">
                            {product.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[var(--tag)] text-[var(--tag-text)]">
                            {displayGender}
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--border)] sm:pr-12">
                <span style={{ color: "var(--price)" }} className="text-base font-semibold tabular-nums">
                    {discountedPrice} ₴
                </span>
                <div className="hidden sm:flex items-center gap-2">
                    {mainVariant.images?.slice(1, 3).map((image, i) => (
                        <ScaleImage key={i} image={image} alt={displayName} />
                    ))}
                </div>
            </div>

            <LikeLabel id={product.id} />
        </div>
    );
};

export default FavouritesRow;
