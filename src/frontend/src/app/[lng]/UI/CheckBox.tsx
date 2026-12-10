'use client'

import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { addToOrder, deleteFromOrder } from "@/store/reducers/cartItemSlice";

const CheckBox = ({ id }: { id: string }) => {
    const dispatch = useAppDispatch();
    const isChecked = useAppSelector((state) => state.cartItemSlice.cartItemIds.includes(id));

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const checked = e.target.checked;
        if (checked) {
            dispatch(addToOrder(id));
        } else {
            dispatch(deleteFromOrder(id));
        }
    };

    return (
        <label className="min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer shrink-0">
            <input
                type="checkbox"
                value={id}
                checked={isChecked}
                onChange={handleCheckboxChange}
                className="w-5 h-5 rounded border border-[var(--border)] accent-[var(--btn)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
            />
        </label>
    );
};

export default CheckBox;
