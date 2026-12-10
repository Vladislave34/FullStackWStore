"use client";

import React from "react";
import TitleButton from "@/app/[lng]/UI/TitleButton";
import useModal from "@/hooks/useModal";
import Modal from "@/app/[lng]/UI/Modal";
import PaymentCardForm from "@/app/[lng]/UI/forms/PaymentCardForm";
import { paymentApi } from "@/services/paymentService";
import Card from "@/app/[lng]/UI/Card";
import { useT } from "next-i18next/client";

const Page = () => {
    const { t } = useT('details');
    const { t: tProfile } = useT('profile');
    const { isOpen, openModal, closeModal } = useModal();
    const { data, isLoading } = paymentApi.useGetCardsByUserQuery();

    return (
        <>
            <div className="p-4 sm:p-6 lg:p-8 min-h-[calc(100vh-75px)] w-full">
                <div className="flex flex-wrap gap-3 py-2 mb-6 justify-between items-center">
                    <h1 className="text-[var(--text)] text-2xl sm:text-3xl font-semibold tracking-tight">
                        {t('cards')}
                    </h1>
                    <TitleButton func={() => openModal()} title={t('add_card')} />
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                        {[1, 2].map((i) => (
                            <div
                                key={i}
                                className="w-full max-w-[380px] mx-auto h-52 rounded-2xl bg-[var(--card)] border border-[var(--border)] animate-pulse"
                            />
                        ))}
                    </div>
                ) : !data || data.length === 0 ? (
                    <div className="w-full rounded-2xl bg-[var(--card)] border border-[var(--border)] p-8 sm:p-12 flex flex-col items-center text-center gap-3">
                        <h3 className="text-lg font-semibold tracking-tight text-[var(--text)]">
                            {tProfile('empty_cards')}
                        </h3>
                        <p className="text-sm text-[var(--muted)] max-w-md">
                            {tProfile('empty_cards_sub')}
                        </p>
                        <div className="mt-2">
                            <TitleButton func={() => openModal()} title={t('add_card')} />
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                        {data.map((card) => (
                            <Card card={card} key={card.id} />
                        ))}
                    </div>
                )}
            </div>

            <Modal isOpen={isOpen} title={t('add_card')} size="md" closeModal={closeModal}>
                <PaymentCardForm closaModal={closeModal} />
            </Modal>
        </>
    );
};

export default Page;
