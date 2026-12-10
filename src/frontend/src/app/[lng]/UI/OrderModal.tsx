'use client'

import React, { useState } from 'react';
import { useAppSelector } from "@/hooks/redux";
import { addressApi } from "@/services/addressService";
import { paymentApi } from "@/services/paymentService";
import { orderApi } from "@/services/orderService";
import { useT } from "next-i18next/client";

interface OrderModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const OrderModal = ({ isOpen, onClose }: OrderModalProps) => {
    const { t } = useT('order_modal');
    const cartItemIds = useAppSelector((state) => state.cartItemSlice.cartItemIds);

    const { data: addresses, isLoading: addressesLoading } = addressApi.useGetAddressesByUserQuery();
    const { data: cards, isLoading: cardsLoading } = paymentApi.useGetCardsByUserQuery();

    const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
    const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null);

    const [addOrder, { isLoading: isSubmitting }] = orderApi.useAddOrderMutation();

    if (!isOpen) return null;

    const canSubmit = !!selectedAddressId && !!selectedPaymentId && cartItemIds.length > 0 && !isSubmitting;

    const handleSubmit = async () => {
        if (!selectedAddressId || !selectedPaymentId) return;

        try {
            await addOrder({
                cartItemIds,
                addressId: selectedAddressId,
                paymentId: selectedPaymentId,
            }).unwrap();

            onClose();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-3 sm:p-4"
            onClick={onClose}
        >
            <div
                className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-xl w-full max-w-md p-4 sm:p-6 max-h-[90dvh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-4 gap-2">
                    <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--text)]">
                        {t('checkoutTitle')}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--accent-soft)] transition cursor-pointer"
                    >
                        ✕
                    </button>
                </div>

                {/* Shipping Address */}
                <div className="mb-5">
                    <h3 className="text-sm font-semibold text-[var(--text)] mb-2">
                        {t('shippingAddress')}
                    </h3>
                    {addressesLoading && (
                        <div className="h-12 rounded-xl bg-[var(--accent-soft)] animate-pulse" />
                    )}
                    <div className="flex flex-col gap-2">
                        {addresses?.map((address) => (
                            <label
                                key={address.id}
                                className={`min-h-[48px] border rounded-xl p-3 cursor-pointer flex items-center gap-3 transition-colors
                                ${selectedAddressId === address.id
                                    ? "border-[var(--btn)] bg-[var(--accent-soft)]"
                                    : "border-[var(--border)] bg-[var(--card)]"}`}
                            >
                                <input
                                    type="radio"
                                    name="address"
                                    className="w-4 h-4 shrink-0"
                                    checked={selectedAddressId === address.id}
                                    onChange={() => setSelectedAddressId(address.id)}
                                />
                                <span className="text-sm text-[var(--text)] leading-snug">
                                    {address.country}, {address.city}, {address.street} {address.houseNumber}
                                </span>
                            </label>
                        ))}
                        {!addressesLoading && addresses?.length === 0 && (
                            <p className="text-sm text-[var(--muted)]">{t('noSavedAddresses')}</p>
                        )}
                    </div>
                </div>

                {/* Payment Card */}
                <div className="mb-6">
                    <h3 className="text-sm font-semibold text-[var(--text)] mb-2">
                        {t('paymentMethod')}
                    </h3>
                    {cardsLoading && (
                        <div className="h-12 rounded-xl bg-[var(--accent-soft)] animate-pulse" />
                    )}
                    <div className="flex flex-col gap-2">
                        {cards?.map((card) => (
                            <label
                                key={card.id}
                                className={`min-h-[48px] border rounded-xl p-3 cursor-pointer flex items-center gap-3 transition-colors
                                ${selectedPaymentId === card.id
                                    ? "border-[var(--btn)] bg-[var(--accent-soft)]"
                                    : "border-[var(--border)] bg-[var(--card)]"}`}
                            >
                                <input
                                    type="radio"
                                    name="payment"
                                    className="w-4 h-4 shrink-0"
                                    checked={selectedPaymentId === card.id}
                                    onChange={() => setSelectedPaymentId(card.id)}
                                />
                                <span className="text-sm text-[var(--text)] tabular-nums">
                                    •••• {card.number?.slice(-4)}
                                </span>
                            </label>
                        ))}
                        {!cardsLoading && cards?.length === 0 && (
                            <p className="text-sm text-[var(--muted)]">{t('noSavedCards')}</p>
                        )}
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={!canSubmit}
                    style={{ background: "var(--btn)" }}
                    className="w-full min-h-[46px] text-white text-sm font-semibold rounded-xl hover:opacity-90 active:scale-[0.99] transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                    {isSubmitting ? t('placingOrder') : t('confirmOrder')}
                </button>
            </div>
        </div>
    );
};

export default OrderModal;
