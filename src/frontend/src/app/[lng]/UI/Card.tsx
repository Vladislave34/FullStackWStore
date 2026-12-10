'use client'

import React, { useState } from 'react';
import { FiCreditCard } from "react-icons/fi";
import IPaymentModel from "@/models/payment/IPaymentModel";
import { FaCcVisa } from "react-icons/fa6";
import { RiMastercardLine } from "react-icons/ri";
import Icon from "@/app/[lng]/UI/Icon";
import { MdDelete, MdEdit } from "react-icons/md";
import UseModal from "@/hooks/useModal";
import EditPaymentCardForm from "@/app/[lng]/UI/forms/EditPaymentCardForm";
import Modal from "@/app/[lng]/UI/Modal";
import { paymentApi } from "@/services/paymentService";
import { useT } from "next-i18next/client";

const Card = ({ card }: { card: IPaymentModel }) => {
    const { t } = useT('card');
    const [isFlipped_, setIsFlipped_] = useState(false);
    const digits = card.number.replace(/\s/g, "").padEnd(16, "•");
    const groups = [
        digits.slice(0, 4),
        digits.slice(4, 8),
        digits.slice(8, 12),
        digits.slice(12, 16),
    ];
    const [deleteCard] = paymentApi.useDeleteCardMutation();
    const { isOpen, openModal, closeModal } = UseModal();
    const date = card.date.split('/');

    return (
        <>
            <div className="flex justify-center w-full">
                <div
                    className="cursor-pointer select-none w-full max-w-[380px] relative"
                    style={{ perspective: "1200px" }}
                    onClick={() => setIsFlipped_((f) => !f)}
                >
                    <div
                        className="relative w-full h-48 sm:h-56 transition-transform duration-500"
                        style={{
                            transformStyle: "preserve-3d",
                            transform: isFlipped_ ? "rotateY(180deg)" : "rotateY(0deg)",
                        }}
                    >
                        {/* Front */}
                        <div
                            className="absolute inset-0 rounded-2xl p-4 sm:p-6 flex flex-col justify-between"
                            style={{
                                backfaceVisibility: "hidden",
                                background: "var(--card)",
                                border: "1px solid var(--border)",
                            }}
                        >
                            <div className="w-12 h-9 rounded-md flex items-center">
                                {card.paymentSystem === "Visa" ? (
                                    <FaCcVisa size={42} color="var(--accent)" />
                                ) : (
                                    <RiMastercardLine size={42} color="var(--accent)" />
                                )}
                            </div>

                            <div
                                className="flex gap-2.5 sm:gap-4 font-mono text-sm sm:text-lg tracking-wider sm:tracking-widest tabular-nums"
                                style={{ color: "var(--text)" }}
                            >
                                {groups.map((group, i) => (
                                    <span key={i} className="flex gap-1">
                                        {group.split("").map((char, j) =>
                                            char === "•" ? (
                                                <span
                                                    key={j}
                                                    className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full inline-block self-center"
                                                    style={{ background: "var(--text)" }}
                                                />
                                            ) : (
                                                <span key={j}>{char}</span>
                                            )
                                        )}
                                    </span>
                                ))}
                            </div>

                            <div className="flex items-end justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                    <p
                                        className="text-[10px] sm:text-xs tracking-wider mb-0.5"
                                        style={{ color: "var(--muted)" }}
                                    >
                                        CARD HOLDER
                                    </p>
                                    <p
                                        className="text-xs sm:text-sm font-semibold uppercase truncate"
                                        style={{ color: "var(--text)" }}
                                    >
                                        {card.ownerName || "YOUR NAME"}
                                    </p>
                                </div>
                                <div className="shrink-0 tabular-nums">
                                    <p
                                        className="text-[10px] sm:text-xs tracking-wider mb-0.5"
                                        style={{ color: "var(--muted)" }}
                                    >
                                        EXPIRES
                                    </p>
                                    <p className="text-xs sm:text-sm font-semibold" style={{ color: "var(--text)" }}>
                                        {date[0] || "MM"}/{date[1] ? date[1].slice(-2) : "YY"}
                                    </p>
                                </div>
                                <FiCreditCard
                                    style={{ color: "var(--muted)" }}
                                    size={24}
                                    strokeWidth={1.5}
                                    className="shrink-0"
                                />
                            </div>
                        </div>

                        {/* Back */}
                        <div
                            className="absolute inset-0 rounded-2xl overflow-hidden"
                            style={{
                                backfaceVisibility: "hidden",
                                transform: "rotateY(180deg)",
                                background: "var(--card)",
                                border: "1px solid var(--border)",
                            }}
                        >
                            <div
                                className="w-full h-10 sm:h-11 mt-5 sm:mt-6"
                                style={{ background: "var(--accent-soft)" }}
                            />

                            <div className="px-5 sm:px-6 mt-5 sm:mt-6">
                                <p
                                    className="text-xs tracking-wider mb-1"
                                    style={{ color: "var(--muted)" }}
                                >
                                    CVC
                                </p>
                                <div
                                    className="rounded-md h-10 flex items-center justify-end px-4"
                                    style={{ background: "var(--accent-soft)" }}
                                >
                                    <span
                                        className="font-mono tracking-widest tabular-nums"
                                        style={{ color: "var(--text)" }}
                                    >
                                        {card.cvv.padEnd(3, "•")}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {!isFlipped_ && (
                        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-10">
                            <button
                                type="button"
                                aria-label="Delete card"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    deleteCard(card.id);
                                }}
                                className="min-w-[44px] min-h-[44px] rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)] active:scale-95 transition"
                            >
                                <Icon width={44} height={44}>
                                    <MdDelete size={20} color="var(--accent-mid)" />
                                </Icon>
                            </button>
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
                                    <MdEdit size={20} color="var(--accent-mid)" />
                                </Icon>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <Modal isOpen={isOpen} closeModal={closeModal} size="md" title={t('edit')}>
                <EditPaymentCardForm closaModal={closeModal} card={card} />
            </Modal>
        </>
    );
};

export default Card;
