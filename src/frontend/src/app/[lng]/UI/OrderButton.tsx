'use client'

import React, { useState } from 'react';
import OrderModal from "@/app/[lng]/UI/OrderModal";
import { useT } from "next-i18next/client";
import { useAppSelector } from "@/hooks/redux";

const OrderButton = () => {
    const { t } = useT('profile');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const selectedCount = useAppSelector((state) => state.cartItemSlice.cartItemIds.length);
    const hasSelected = selectedCount > 0;

    return (
        <>
            <button
                type="button"
                disabled={!hasSelected}
                onClick={() => setIsModalOpen(true)}
                style={{ background: "var(--btn)" }}
                className="
                    min-h-[44px] px-4
                    text-white text-sm font-semibold
                    rounded-xl hover:opacity-90 active:scale-95 transition
                    flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer
                    disabled:opacity-40 disabled:cursor-not-allowed
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
                "
            >
                <span>{t('do_order')}</span>
                {hasSelected && (
                    <span className="px-1.5 py-0.5 text-xs rounded-full bg-white/20 tabular-nums">
                        {selectedCount}
                    </span>
                )}
            </button>

            <OrderModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </>
    );
};

export default OrderButton;
