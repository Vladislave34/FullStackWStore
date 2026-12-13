import { memo, useMemo } from "react";
import Image from "next/image";
import SaleLabel from "@/app/[lng]/UI/SaleLabel";
import LikeLabel from "@/app/[lng]/UI/LikeLabel";
import IProductModel from "@/models/product/IProductModel";
import { useRouter } from "next/navigation";

const ProductCard = ({ product, lng }: { product: IProductModel; lng: string }) => {
    const router = useRouter();
    const mainVariant = product.variants?.[0];
    const mainImage = mainVariant?.images?.[0];

    const sale = useMemo(() => {
        const saled = product.variants
            ?.filter((variant) => variant.sale > 0)
            .slice()
            .sort((a, b) => b.sale - a.sale);
        if (!saled || saled.length === 0) return "0";
        return saled[0].sale.toString() ?? "0";
    }, [product.variants]);

    if (!mainVariant) return null;

    const discountedPrice = Math.round(
        mainVariant.price - mainVariant.price * ((mainVariant.sale ?? 0) / 100)
    );
    const displayName = lng === "en" ? product.name : (product.nameUk || product.name);

    return (
        <article
            style={{ background: "var(--card)" }}
            tabIndex={0}
            role="link"
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    router.push(`/${lng}/products/${product.id}/productVariants/${mainVariant.id}`);
                }
            }}
            onClick={() =>
                router.push(`/${lng}/products/${product.id}/productVariants/${mainVariant.id}`)
            }
            className="w-full rounded-2xl border border-[var(--border)] overflow-hidden relative cursor-pointer flex flex-col group hover:shadow-md active:scale-[0.99] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
        >
            <div className="relative w-full aspect-[4/5] sm:h-64 overflow-hidden bg-[var(--accent-soft)]">
                {mainImage ? (
                    <Image
                        src={mainImage}
                        width={600}
                        height={750}
                        alt={displayName ?? ""}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        unoptimized
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-[var(--muted)]">
                        No image
                    </div>
                )}
            </div>

            <div className="flex flex-col justify-between flex-1 p-4 gap-2">
                <div>
                    <h3
                        style={{ color: "var(--text)" }}
                        className="font-medium text-base tracking-tight line-clamp-1"
                    >
                        {displayName}
                    </h3>
                    <p style={{ color: "var(--muted)" }} className="text-xs sm:text-sm mt-0.5 line-clamp-1">
                        {product.category}
                    </p>
                </div>

                <div className="flex items-baseline gap-2 pt-1 tabular-nums">
                    <span style={{ color: "var(--price)" }} className="font-semibold text-base">
                        {discountedPrice} ₴
                    </span>
                    {mainVariant.sale > 0 && (
                        <span style={{ color: "var(--muted)" }} className="text-xs line-through">
                            {mainVariant.price} ₴
                        </span>
                    )}
                </div>
            </div>

            <SaleLabel sale={sale} />
            <LikeLabel id={product.id} />
        </article>
    );
};

export default memo(ProductCard);
