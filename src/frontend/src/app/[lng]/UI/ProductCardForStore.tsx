"use client"

import { FC, useState } from "react";
import { FaCircleArrowRight } from "react-icons/fa6";
import IProductModel from "@/models/product/IProductModel";
import { IoIosArrowForward } from "react-icons/io";
import Button from "@/app/[lng]/UI/Button";
import ProductVariantAddFrom from "@/app/[lng]/UI/forms/ProductVariantAddFrom";
import { useT } from "next-i18next/client";
import { productVariantApi } from "@/services/productVariantService";
import ProductVariantRow from "@/app/[lng]/UI/ProductVariantRow";
import { productApi } from "@/services/productService";
import useModal from "@/hooks/useModal";
import EditProductForm from "@/app/[lng]/UI/forms/EditProductForm";
import Modal from "@/app/[lng]/UI/Modal";

interface ProductCardForStoreProps {
    product: IProductModel;
    lng: string;
}

const ProductCardForStore: FC<ProductCardForStoreProps> = ({ product, lng }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isOpenId, setIsOpenId] = useState(false);
    const [copied, setCopied] = useState(false);

    const [deleteProduct] = productApi.useDeleteProductMutation();
    const { data } = productVariantApi.useGetProductVariantByProductIdQuery(product.id);

    const { t } = useT('product_card_for_store');
    const {
        isOpen: isOpenModalEditProduct,
        closeModal: closeModalEditProduct,
        openModal: openModalEditProduct,
    } = useModal();
    const {
        isOpen: isOpenModalAddVariant,
        closeModal: closeModalAddVariant,
        openModal: openModalAddVariant,
    } = useModal();

    const handleCopy = (e: React.MouseEvent) => {
        e.stopPropagation();
        navigator.clipboard.writeText(product.id);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };

    const displayName = lng === "en" ? product.name : (product.nameUk || product.name);
    const displayGender = lng === "en" ? product.gender : product.genderUk;

    return (
        <>
            <div className="w-full bg-[var(--card)] rounded-2xl overflow-hidden border border-[var(--border)]">
                <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
                        <button
                            type="button"
                            onClick={() => setIsOpenId((prev) => !prev)}
                            className="inline-flex items-center gap-1 text-xs font-mono px-2 py-1 rounded-lg bg-[var(--tag)] text-[var(--tag-text)] cursor-pointer max-w-full"
                        >
                            {isOpenId ? (
                                <>
                                    <span onClick={handleCopy} className="truncate max-w-[180px] sm:max-w-none">
                                        {copied ? "Copied!" : product.id}
                                    </span>
                                    <IoIosArrowForward size={14} className="rotate-180 shrink-0" />
                                </>
                            ) : (
                                <>
                                    <span>{product.id.slice(0, 4)}…</span>
                                    <IoIosArrowForward size={14} className="shrink-0" />
                                </>
                            )}
                        </button>

                        <span className="font-semibold text-sm sm:text-base text-[var(--text)] break-words">
                            {displayName}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-md bg-[var(--tag)] text-[var(--tag-text)]">
                            {product.category}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-md bg-[var(--tag)] text-[var(--tag-text)]">
                            {displayGender}
                        </span>
                    </div>

                    <button
                        type="button"
                        aria-label="Toggle product variants"
                        aria-expanded={isOpen}
                        onClick={() => setIsOpen((prev) => !prev)}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-[var(--accent-soft)] transition cursor-pointer shrink-0"
                    >
                        <FaCircleArrowRight
                            size={22}
                            color="var(--accent)"
                            className={`transition-transform duration-300 ${isOpen ? "rotate-90" : "rotate-0"}`}
                        />
                    </button>
                </div>

                <div className={`grid transition-all duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                        <div className="px-4 sm:px-5 pb-4 flex flex-col sm:flex-row gap-2 border-t border-[var(--border)] pt-4">
                            <Button handleClick={() => openModalAddVariant()}>
                                {t('add_variant')}
                            </Button>
                            <Button handleClick={() => openModalEditProduct()}>
                                {t('edit_product')}
                            </Button>
                            <Button handleClick={async () => await deleteProduct({ id: product.id }).unwrap()}>
                                {t('delete_product')}
                            </Button>
                        </div>

                        {data && data.length > 0 && (
                            <div className="flex flex-col gap-2 px-4 sm:px-5 pb-5 max-h-72 overflow-y-auto">
                                {data.map((productVariant) => (
                                    <ProductVariantRow
                                        productVariant={productVariant}
                                        key={productVariant.id}
                                        lng={lng}
                                        productId={product.id}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Modal isOpen={isOpenModalEditProduct} closeModal={closeModalEditProduct}>
                <EditProductForm lng={lng} closeModal={closeModalEditProduct} product={product} />
            </Modal>
            <Modal isOpen={isOpenModalAddVariant} closeModal={closeModalAddVariant}>
                <ProductVariantAddFrom lng={lng} closeModal={closeModalAddVariant} productId={product.id} />
            </Modal>
        </>
    );
};

export default ProductCardForStore;
