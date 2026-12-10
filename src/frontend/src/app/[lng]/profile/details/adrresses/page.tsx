"use client";

import TitleButton from "@/app/[lng]/UI/TitleButton";
import Modal from "@/app/[lng]/UI/Modal";
import React from "react";
import useModal from "@/hooks/useModal";
import AddAddressForm from "@/app/[lng]/UI/forms/AddAdrressForm";
import { addressApi } from "@/services/addressService";
import AddressCard from "@/app/[lng]/UI/AddressCard";
import { useT } from "next-i18next/client";

const Page = () => {
    const { t } = useT('details');
    const { t: tProfile } = useT('profile');
    const { isOpen, openModal, closeModal } = useModal();
    const { data, isLoading } = addressApi.useGetAddressesByUserQuery();

    return (
        <>
            <div className="p-4 sm:p-6 lg:p-8 min-h-[calc(100vh-75px)] w-full">
                <div className="flex flex-wrap gap-3 py-2 mb-6 justify-between items-center">
                    <h1 className="text-[var(--text)] text-2xl sm:text-3xl font-semibold tracking-tight">
                        {t('address')}
                    </h1>
                    <TitleButton func={() => openModal()} title={t("add_address")} />
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {[1, 2].map((i) => (
                            <div
                                key={i}
                                className="h-20 rounded-2xl bg-[var(--card)] border border-[var(--border)] animate-pulse"
                            />
                        ))}
                    </div>
                ) : !data || data.length === 0 ? (
                    <div className="w-full rounded-2xl bg-[var(--card)] border border-[var(--border)] p-8 sm:p-12 flex flex-col items-center text-center gap-3">
                        <h3 className="text-lg font-semibold tracking-tight text-[var(--text)]">
                            {tProfile('empty_addresses')}
                        </h3>
                        <p className="text-sm text-[var(--muted)] max-w-md">
                            {tProfile('empty_addresses_sub')}
                        </p>
                        <div className="mt-2">
                            <TitleButton func={() => openModal()} title={t("add_address")} />
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {data.map((adrress) => (
                            <AddressCard address={adrress} key={adrress.id} />
                        ))}
                    </div>
                )}
            </div>

            <Modal isOpen={isOpen} title={t("add_address")} size="md" closeModal={closeModal}>
                <AddAddressForm closeModal={closeModal} />
            </Modal>
        </>
    );
};

export default Page;
