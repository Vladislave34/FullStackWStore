'use client'

import React from 'react';
import { FiMapPin } from "react-icons/fi";
import { MdDelete, MdEdit } from "react-icons/md";
import Icon from "@/app/[lng]/UI/Icon";
import UseModal from "@/hooks/useModal";
import Modal from "@/app/[lng]/UI/Modal";
import EditAddressForm from "@/app/[lng]/UI/forms/EditAddressForm";
import { addressApi } from "@/services/addressService";
import IAddressModel from "@/models/address/IAddressModel";
import { useT } from "next-i18next/client";

interface AddressCardProps {
    address: IAddressModel;
    isSelected?: boolean;
    onSelect?: (id: string) => void;
}

const AddressCard = ({ address, isSelected, onSelect }: AddressCardProps) => {
    const [deleteAddress] = addressApi.useDeleteAddressMutation();
    const { isOpen, openModal, closeModal } = UseModal();
    const { t } = useT('address_card');

    return (
        <>
            <div
                onClick={() => onSelect?.(address.id)}
                className={`
                    group relative flex items-center gap-3.5 p-4 rounded-2xl
                    bg-[var(--card)] border transition-colors
                    ${isSelected ? "border-[var(--btn)]" : "border-[var(--border)]"}
                    ${onSelect ? "cursor-pointer hover:border-[var(--accent-mid)]" : ""}
                `}
            >
                <div className="flex items-center justify-center shrink-0 w-11 h-11 rounded-full bg-[var(--accent-soft)]">
                    <FiMapPin size={18} className="text-[var(--accent)]" />
                </div>

                <div className="flex-1 min-w-0">
                    <p className="text-sm sm:text-[15px] font-medium text-[var(--text)] truncate">
                        {address.street}, {address.houseNumber}
                    </p>
                    <p className="text-xs sm:text-[13px] text-[var(--muted)] mt-0.5 truncate">
                        {address.city}, {address.country}
                    </p>
                </div>

                <div
                    className="
                        flex items-center gap-1.5 shrink-0
                        opacity-100 md:opacity-0 md:group-hover:opacity-100 focus-within:opacity-100 transition-opacity
                    "
                >
                    <button
                        type="button"
                        aria-label={t('edit')}
                        onClick={(e) => {
                            e.stopPropagation();
                            openModal();
                        }}
                        className="min-w-[44px] min-h-[44px] rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)] active:scale-95 transition"
                    >
                        <Icon width={44} height={44}>
                            <MdEdit size={18} color="var(--accent-mid)" />
                        </Icon>
                    </button>

                    <button
                        type="button"
                        aria-label={t('delete')}
                        onClick={(e) => {
                            e.stopPropagation();
                            deleteAddress(address.id);
                        }}
                        className="min-w-[44px] min-h-[44px] rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)] active:scale-95 transition"
                    >
                        <Icon width={44} height={44}>
                            <MdDelete size={18} color="var(--accent-mid)" />
                        </Icon>
                    </button>
                </div>

                {isSelected && (
                    <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-[var(--price)]" />
                )}
            </div>

            <Modal isOpen={isOpen} closeModal={closeModal} size="md" title={t('edit_title')}>
                <EditAddressForm closeModal={closeModal} address={address} />
            </Modal>
        </>
    );
};

export default AddressCard;
