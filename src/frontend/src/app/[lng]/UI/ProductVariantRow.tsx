'use client'

import IProductVariantModel from "@/models/product/variant/IProductVariantModel";
import { useState } from "react";
import { IoIosArrowForward } from "react-icons/io";
import Icon from "@/app/[lng]/UI/Icon";
import { MdDelete, MdEdit } from "react-icons/md";
import { productVariantApi } from "@/services/productVariantService";
import { useRouter } from "next/navigation";

const ProductVariantRow = ({
    productVariant,
    lng,
    productId,
}: {
    productVariant: IProductVariantModel;
    lng: string;
    productId: string;
}) => {
    const [isOpenId, setIsOpenId] = useState(false);
    const [copied, setCopied] = useState(false);
    const [deleteProductVariant] = productVariantApi.useDeleteProductVariantMutation();
    const router = useRouter();

    const handleCopy = (e: React.MouseEvent) => {
        e.stopPropagation();
        navigator.clipboard.writeText(productVariant.id);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };

    return (
        <div className="flex flex-wrap sm:flex-nowrap gap-3 bg-[var(--surface)] rounded-xl border border-[var(--border)] p-3.5 sm:p-4 justify-between items-center">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0 flex-1">
                <button
                    type="button"
                    onClick={() => setIsOpenId((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-xs font-mono px-2 py-1 rounded-lg bg-[var(--tag)] text-[var(--tag-text)] cursor-pointer max-w-full"
                >
                    {isOpenId ? (
                        <>
                            <span onClick={handleCopy} className="truncate max-w-[160px] sm:max-w-none">
                                {copied ? "Copied!" : productVariant.id}
                            </span>
                            <IoIosArrowForward size={14} className="rotate-180 shrink-0" />
                        </>
                    ) : (
                        <>
                            <span>{productVariant.id.slice(0, 4)}…</span>
                            <IoIosArrowForward size={14} className="shrink-0" />
                        </>
                    )}
                </button>

                <span className="text-sm font-medium text-[var(--text)]">
                    {lng === "en" ? productVariant.colorName : productVariant.colorNameUk}
                </span>
                <span className="text-xs px-2 py-0.5 rounded-md bg-[var(--tag)] text-[var(--tag-text)] font-semibold">
                    {productVariant.sizeName}
                </span>
                <span style={{ color: "var(--price)" }} className="text-sm font-semibold tabular-nums">
                    {productVariant.price} ₴
                </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
                <button
                    type="button"
                    aria-label="Edit variant"
                    onClick={() =>
                        router.push(
                            `/${lng}/profile/store/products/${productId}/productVariants/${productVariant.id}`
                        )
                    }
                    className="min-w-[44px] min-h-[44px] rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)] active:scale-95 transition"
                >
                    <Icon height={44} width={44}>
                        <MdEdit size={20} color="var(--accent-mid)" />
                    </Icon>
                </button>
                <button
                    type="button"
                    aria-label="Delete variant"
                    onClick={() => deleteProductVariant(productVariant.id)}
                    className="min-w-[44px] min-h-[44px] rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)] active:scale-95 transition"
                >
                    <Icon height={44} width={44}>
                        <MdDelete size={20} color="var(--accent-mid)" />
                    </Icon>
                </button>
            </div>
        </div>
    );
};

export default ProductVariantRow;
