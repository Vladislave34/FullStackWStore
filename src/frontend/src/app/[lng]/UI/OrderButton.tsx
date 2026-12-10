'use client'

import React, { useState } from 'react';
import OrderModal from "@/app/[lng]/UI/OrderModal";
import { useT } from "next-i18next/client";

const OrderButton = () => {
    const { t } = useT('profile');
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                style={{ background: "var(--btn)" }}
                className="
                    min-h-[44px] px-4
                    text-white text-sm font-semibold
                    rounded-xl hover:opacity-90 active:scale-95 transition
                    flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
                "
            >
                {t('do_order')}
            </button>

            <OrderModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </>
    );
};

export default OrderButton;
