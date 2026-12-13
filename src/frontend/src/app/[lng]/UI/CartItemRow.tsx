import ICartitemDetailModel from "@/models/cartitem/ICartitemDetailModel";
import ScaleImage from "@/app/[lng]/UI/ScaleImage";
import CheckBox from "@/app/[lng]/UI/CheckBox";

const CartItemRow = ({ cartItem, lng }: { cartItem: ICartitemDetailModel; lng: string }) => {
    const product = cartItem.product;
    const productVariant = cartItem.productVariant;
    const displayName = lng === "en" ? product.name : (product.nameUk || product.name);
    const displayColor = lng === "en" ? productVariant.color : productVariant.colorUk;
    const previewImages = productVariant?.images?.slice(0, 2) ?? [];

    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--card)] rounded-2xl border border-[var(--border)] p-4 sm:p-5 w-full">
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
                {previewImages[0] && (
                    <ScaleImage image={previewImages[0]} alt={displayName} />
                )}

                <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <p className="text-sm sm:text-base font-semibold text-[var(--text)] truncate">
                        {displayName}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="px-2 py-0.5 rounded-md bg-[var(--tag)] text-[var(--tag-text)]">
                            {displayColor}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[var(--tag)] text-[var(--tag-text)]">
                            {productVariant.size}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[var(--tag)] text-[var(--tag-text)] tabular-nums">
                            × {cartItem.quantity}
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--border)]">
                <span style={{ color: "var(--price)" }} className="text-base font-semibold tabular-nums">
                    {cartItem.price * cartItem.quantity} ₴
                </span>
                <CheckBox id={cartItem.id} />
            </div>
        </div>
    );
};

export default CartItemRow;
