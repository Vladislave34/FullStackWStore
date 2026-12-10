"use client";

import { useEffect, useMemo, useState } from "react";
import IProductModel from "@/models/product/IProductModel";
import IProductVariantModel from "@/models/product/variant/IProductVariantModel";
import { usePathname, useRouter } from "next/navigation";
import useModal from "@/hooks/useModal";
import Modal from "@/app/[lng]/UI/Modal";
import AddToCartForm from "@/app/[lng]/UI/forms/AddToCartForm";
import { useT } from "next-i18next/client";

const parseSize = (s: string) => {
    const match = s.match(/^(X*)(S|M|L)$/i);
    if (!match) return null;
    const [, xs, base] = match;
    return { base: base.toUpperCase(), xCount: xs.length };
};

const compareSizes = (a: string, b: string) => {
    const pa = parseSize(a);
    const pb = parseSize(b);

    if (pa && pb) {
        const rank = (p: NonNullable<typeof pa>) => {
            if (p.base === "S") return -p.xCount;
            if (p.base === "M") return 100;
            return 200 + p.xCount;
        };
        return rank(pa) - rank(pb);
    }

    const na = Number(a);
    const nb = Number(b);
    if (!isNaN(na) && !isNaN(nb)) return na - nb;

    return a.localeCompare(b);
};

const ProductInfo = ({
    data,
    lng,
    initialVariantId,
}: {
    data: IProductModel;
    lng?: string;
    initialVariantId?: string;
}) => {
    const router = useRouter();
    const pathname = usePathname();
    const { t } = useT("filter");
    const isUk = lng !== "en";
    const variants = data?.variants ?? [];
    const { isOpen, openModal, closeModal } = useModal();
    const colorKey = (v: IProductVariantModel) => (isUk ? v.colorNameUk : v.colorName);

    const allColors = useMemo(() => {
        const seen = new Map<string, IProductVariantModel>();
        variants.forEach((v) => {
            const key = colorKey(v);
            if (!seen.has(key)) seen.set(key, v);
        });
        return Array.from(seen.entries()).sort(([a], [b]) =>
            a.localeCompare(b, isUk ? "uk" : "en")
        );
    }, [variants, isUk]);

    const allSizes = useMemo(() => {
        const unique = Array.from(new Set(variants.map((v) => v.sizeName)));
        return unique.sort(compareSizes);
    }, [variants]);

    const defaultVariant = useMemo(() => {
        if (!variants.length) return undefined;
        if (initialVariantId) {
            const found = variants.find((v) => v.id === initialVariantId);
            if (found) return found;
        }
        return variants[0];
    }, [variants, initialVariantId]);

    const [manualColor, setManualColor] = useState<string | undefined>();
    const [manualSize, setManualSize] = useState<string | undefined>();

    useEffect(() => {
        setManualColor(undefined);
        setManualSize(undefined);
    }, [data?.id]);

    const selectedColor =
        manualColor ?? (defaultVariant ? colorKey(defaultVariant) : allColors[0]?.[0]);
    const selectedSize = manualSize ?? defaultVariant?.sizeName ?? allSizes[0];

    const sizesForSelectedColor = useMemo(
        () =>
            new Set(
                variants.filter((v) => colorKey(v) === selectedColor).map((v) => v.sizeName)
            ),
        [variants, selectedColor, isUk]
    );

    const colorsForSelectedSize = useMemo(
        () =>
            new Set(
                variants.filter((v) => v.sizeName === selectedSize).map((v) => colorKey(v))
            ),
        [variants, selectedSize, isUk]
    );

    const activeVariant = useMemo(
        () =>
            variants.find(
                (v) => colorKey(v) === selectedColor && v.sizeName === selectedSize
            ),
        [variants, selectedColor, selectedSize, isUk]
    );

    useEffect(() => {
        if (!activeVariant) return;

        const segments = pathname.split("/");
        const currentLast = segments[segments.length - 1];

        if (currentLast === activeVariant.id) return;

        segments[segments.length - 1] = activeVariant.id;
        router.replace(segments.join("/"), { scroll: false });
    }, [activeVariant, pathname, router]);

    const handleColorClick = (color: string) => {
        setManualColor(color);
        const availableSizes = new Set(
            variants.filter((v) => colorKey(v) === color).map((v) => v.sizeName)
        );
        if (!selectedSize || !availableSizes.has(selectedSize)) {
            const fallback = allSizes.find((s) => availableSizes.has(s));
            setManualSize(fallback);
        }
    };

    const handleSizeClick = (size: string) => {
        setManualSize(size);
        const availableColors = new Set(
            variants.filter((v) => v.sizeName === size).map((v) => colorKey(v))
        );
        if (!selectedColor || !availableColors.has(selectedColor)) {
            const fallback = allColors.find(([c]) => availableColors.has(c))?.[0];
            setManualColor(fallback);
        }
    };

    const finalPrice = activeVariant
        ? Math.round(activeVariant.price - activeVariant.price * (activeVariant.sale / 100))
        : undefined;
    const hasSale = !!activeVariant?.sale;

    return (
        <>
            <div
                className="
                    w-full max-w-xl mx-auto
                    md:mx-0 md:absolute md:bottom-12 md:right-[6%] lg:right-[10%] md:z-20 md:w-[390px]
                    bg-[var(--card)] border border-[var(--border)]
                    rounded-2xl p-5 sm:p-6 flex flex-col gap-4 shadow-lg
                "
            >
                {/* Title + Price */}
                <div className="flex items-start justify-between gap-4">
                    <h1 className="font-bold uppercase tracking-tight text-lg sm:text-xl leading-snug text-[var(--text)]">
                        {isUk ? (data?.nameUk || data?.name) : data?.name}
                    </h1>
                    <div className="flex flex-col items-end shrink-0 tabular-nums">
                        {hasSale && (
                            <span className="text-xs sm:text-sm line-through text-[var(--muted)]">
                                {activeVariant?.price} {t("currency")}
                            </span>
                        )}
                        <span style={{ color: "var(--price)" }} className="font-bold text-lg sm:text-xl whitespace-nowrap">
                            {finalPrice} {t("currency")}
                        </span>
                    </div>
                </div>

                {/* Description */}
                <p className="text-sm text-[var(--muted)] leading-relaxed md:line-clamp-3">
                    {isUk ? (data?.descriptionUk || data?.description) : data?.description}
                </p>

                {/* Colors */}
                {allColors.length > 0 && (
                    <div className="flex flex-col gap-2">
                        <div className="flex flex-wrap gap-2">
                            {allColors.map(([label, variant]) => {
                                const unavailable = !colorsForSelectedSize.has(label);
                                return (
                                    <button
                                        key={label}
                                        type="button"
                                        onClick={() => handleColorClick(label)}
                                        className={`
                                            min-w-[44px] min-h-[44px] w-11 h-11 rounded-xl border-2 overflow-hidden relative
                                            transition active:scale-95 cursor-pointer
                                            focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
                                            ${selectedColor === label ? "border-[var(--btn)] ring-1 ring-[var(--btn)]" : "border-[var(--border)]"}
                                            ${unavailable ? "opacity-35" : ""}
                                        `}
                                        aria-label={label}
                                    >
                                        {variant.images?.[0] ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img src={variant.images[0]} alt={label} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full bg-[var(--muted)]" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                        <span className="text-xs uppercase tracking-wide text-[var(--muted)]">
                            {selectedColor}
                        </span>
                    </div>
                )}

                <div className="h-px bg-[var(--border)]" />

                {/* Sizes */}
                {allSizes.length > 0 && (
                    <div className="flex flex-col gap-2">
                        <span className="font-semibold uppercase text-xs tracking-wide text-[var(--muted)]">
                            {t("sizes_label")}
                        </span>
                        <div className="flex flex-wrap gap-2">
                            {allSizes.map((size) => {
                                const unavailable = !sizesForSelectedColor.has(size);
                                const isSelected = selectedSize === size;
                                return (
                                    <button
                                        key={size}
                                        type="button"
                                        onClick={() => handleSizeClick(size)}
                                        className={`
                                            min-h-[44px] min-w-[44px] px-3 rounded-xl border text-sm font-semibold
                                            transition active:scale-95 cursor-pointer
                                            focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
                                            ${isSelected
                                                ? "bg-[var(--btn)] text-white border-[var(--btn)]"
                                                : "bg-[var(--bg)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--accent-soft)]"
                                            }
                                            ${unavailable ? "opacity-35" : ""}
                                        `}
                                    >
                                        {size}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Add to Cart CTA */}
                <button
                    type="button"
                    disabled={!activeVariant}
                    style={{ background: "var(--btn)" }}
                    className="
                        mt-1 min-h-[48px] w-full text-white
                        font-semibold uppercase tracking-wide text-sm py-3 rounded-xl
                        hover:opacity-90 active:scale-[0.99]
                        disabled:opacity-40 disabled:cursor-not-allowed
                        transition cursor-pointer
                        focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
                    "
                    onClick={() => openModal()}
                >
                    {t("add_to_cart")}
                </button>
            </div>

            {activeVariant && (
                <Modal isOpen={isOpen} closeModal={closeModal} title={t("cart_title")} size="sm">
                    <AddToCartForm
                        productVariantId={activeVariant.id}
                        price={finalPrice ?? activeVariant.price}
                        closeModal={closeModal}
                    />
                </Modal>
            )}
        </>
    );
};

export default ProductInfo;
